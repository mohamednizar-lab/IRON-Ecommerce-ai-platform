from __future__ import annotations

import re
from dataclasses import dataclass
from typing import TypeVar

from app.schemas.recommendations import RecommendationItem
from app.schemas.recommendations import RecommendationRequestContext, RecommendationResponse
from app.services.catalog import (
    BehaviorSignalProduct,
    BehaviorUnavailableError,
    CatalogProduct,
    CatalogUnavailableError,
    UserBehaviorContext,
    fetch_catalog_products,
    fetch_user_behavior_context,
)


PRODUCT_CATEGORY_WEIGHT = 0.42
PRODUCT_BRAND_WEIGHT = 0.18
PRODUCT_NAME_WEIGHT = 0.20
PRODUCT_DESCRIPTION_WEIGHT = 0.10
PRODUCT_PRICE_WEIGHT = 0.07
PRODUCT_STOCK_WEIGHT = 0.03

PERSONAL_CATEGORY_WEIGHT = 0.40
PERSONAL_BRAND_WEIGHT = 0.20
PERSONAL_PRICE_WEIGHT = 0.16
PERSONAL_TEXT_WEIGHT = 0.19
PERSONAL_STOCK_WEIGHT = 0.05

ORDER_SIGNAL_WEIGHT = 1.0
CART_SIGNAL_WEIGHT = 1.15
DESCRIPTION_TOKEN_WEIGHT = 0.4

PreferenceKey = TypeVar("PreferenceKey")


@dataclass(frozen=True)
class CandidateScore:
    product: CatalogProduct
    total_score: float
    same_category: bool
    same_brand: bool
    name_overlap: float
    description_overlap: float
    price_similarity: float
    in_stock_bonus: float


@dataclass(frozen=True)
class UserPreferenceProfile:
    excluded_product_ids: set[int]
    purchased_category_ids: set[int]
    cart_category_ids: set[int]
    purchased_brands: set[str]
    cart_brands: set[str]
    category_preferences: dict[int, float]
    brand_preferences: dict[str, float]
    token_preferences: dict[str, float]
    preferred_price: float | None
    price_spread: float


@dataclass(frozen=True)
class PersonalizedCandidateScore:
    product: CatalogProduct
    total_score: float
    category_preference: float
    brand_preference: float
    price_similarity: float
    text_similarity: float
    in_stock_bonus: float
    matches_purchased_category: bool
    matches_purchased_brand: bool
    matches_cart_category: bool
    matches_cart_brand: bool


def build_recommendations(request: RecommendationRequestContext) -> RecommendationResponse:
    normalized_user_id = request.userId.strip() if isinstance(request.userId, str) else request.userId
    normalized_user_id = normalized_user_id or None

    if normalized_user_id is None and request.productId is None:
        return RecommendationResponse(
            request=request,
            message="Recommendations currently require userId or productId.",
            recommendations=[],
        )

    try:
        catalog = fetch_catalog_products()
    except CatalogUnavailableError as exc:
        return RecommendationResponse(
            request=request,
            message=str(exc),
            recommendations=[],
        )

    if normalized_user_id is not None:
        try:
            behavior_context = fetch_user_behavior_context(normalized_user_id)
        except BehaviorUnavailableError as exc:
            if request.productId is not None:
                return build_catalog_recommendations(
                    request,
                    catalog=catalog,
                    mode_note="Personalized behavior signals were unavailable, so product similarity was used instead.",
                )

            return RecommendationResponse(
                request=request,
                placeholder=False,
                source="behavior-personalized",
                message=str(exc),
                recommendations=[],
            )

        if behavior_context.purchased_products or behavior_context.cart_products:
            return build_personalized_recommendations(
                request,
                catalog=catalog,
                behavior_context=behavior_context,
            )

        if request.productId is not None:
            return build_catalog_recommendations(
                request,
                catalog=catalog,
                mode_note="No purchase or cart activity was available for this shopper, so product similarity was used instead.",
            )

        return RecommendationResponse(
            request=request,
            placeholder=False,
            source="behavior-personalized",
            message="Personalized recommendations need order or cart activity for this shopper.",
            recommendations=[],
        )

    return build_catalog_recommendations(request, catalog=catalog)


def build_catalog_recommendations(
    request: RecommendationRequestContext,
    catalog: list[CatalogProduct] | None = None,
    mode_note: str | None = None,
) -> RecommendationResponse:
    if request.productId is None:
        return RecommendationResponse(
            request=request,
            message="Catalog-based recommendations currently require productId.",
            recommendations=[],
        )

    if catalog is None:
        try:
            catalog = fetch_catalog_products()
        except CatalogUnavailableError as exc:
            return RecommendationResponse(
                request=request,
                message=str(exc),
                recommendations=[],
            )

    reference_product = next((product for product in catalog if product.product_id == request.productId), None)
    if reference_product is None:
        return RecommendationResponse(
            request=request,
            placeholder=False,
            source="catalog-similarity",
            message=f"No catalog product was found for productId {request.productId}.",
            recommendations=[],
        )

    scored_candidates = [
        _score_candidate(reference_product, candidate)
        for candidate in catalog
        if candidate.product_id != reference_product.product_id
    ]

    ranked_candidates = sorted(
        (candidate for candidate in scored_candidates if candidate.total_score > 0),
        key=lambda candidate: (-candidate.total_score, candidate.product.product_id),
    )[: request.limit]

    recommendations = [
        RecommendationItem(
            productId=candidate.product.product_id,
            score=round(candidate.total_score, 4),
            reason=_build_catalog_reason(candidate),
        )
        for candidate in ranked_candidates
    ]

    message = (
        "Generated catalog-based recommendations from category, brand, keywords, price, and stock signals."
        if recommendations
        else "No similar products were found in the current catalog."
    )

    if mode_note:
        message = f"{mode_note} {message}"

    return RecommendationResponse(
        request=request,
        placeholder=False,
        source="catalog-similarity",
        message=message,
        recommendations=recommendations,
    )


def build_personalized_recommendations(
    request: RecommendationRequestContext,
    catalog: list[CatalogProduct],
    behavior_context: UserBehaviorContext,
) -> RecommendationResponse:
    profile = _build_user_preference_profile(behavior_context, request.productId)

    scored_candidates = [
        _score_personalized_candidate(profile, candidate)
        for candidate in catalog
        if candidate.product_id not in profile.excluded_product_ids
    ]

    ranked_candidates = sorted(
        (candidate for candidate in scored_candidates if candidate.total_score > 0),
        key=lambda candidate: (-candidate.total_score, candidate.product.product_id),
    )[: request.limit]

    recommendations = [
        RecommendationItem(
            productId=candidate.product.product_id,
            score=round(candidate.total_score, 4),
            reason=_build_personalized_reason(candidate),
        )
        for candidate in ranked_candidates
    ]

    message = (
        "Generated personalized recommendations from order history, cart intent, price preferences, and product keywords."
        if recommendations
        else "No personalized products were found beyond this shopper's recent orders and cart items."
    )

    return RecommendationResponse(
        request=request,
        placeholder=False,
        source="behavior-personalized",
        message=message,
        recommendations=recommendations,
    )


def _build_user_preference_profile(
    behavior_context: UserBehaviorContext,
    requested_product_id: int | None,
) -> UserPreferenceProfile:
    purchased_category_ids: set[int] = set()
    cart_category_ids: set[int] = set()
    purchased_brands: set[str] = set()
    cart_brands: set[str] = set()
    category_preferences: dict[int, float] = {}
    brand_preferences: dict[str, float] = {}
    token_preferences: dict[str, float] = {}
    excluded_product_ids = {
        product.product_id for product in behavior_context.purchased_products + behavior_context.cart_products
    }

    if requested_product_id is not None:
        excluded_product_ids.add(requested_product_id)

    weighted_price_total = 0.0
    total_price_weight = 0.0
    price_samples: list[float] = []

    for product in behavior_context.purchased_products:
        price_weight = _apply_behavior_signal(
            product,
            ORDER_SIGNAL_WEIGHT,
            category_preferences,
            brand_preferences,
            token_preferences,
            purchased_category_ids,
            purchased_brands,
        )
        if product.price is not None:
            weighted_price_total += product.price * price_weight
            total_price_weight += price_weight
            price_samples.append(product.price)

    for product in behavior_context.cart_products:
        price_weight = _apply_behavior_signal(
            product,
            CART_SIGNAL_WEIGHT,
            category_preferences,
            brand_preferences,
            token_preferences,
            cart_category_ids,
            cart_brands,
        )
        if product.price is not None:
            weighted_price_total += product.price * price_weight
            total_price_weight += price_weight
            price_samples.append(product.price)

    preferred_price = weighted_price_total / total_price_weight if total_price_weight > 0 else None
    price_spread = 0.0
    if preferred_price is not None and price_samples:
        price_spread = max(max(price_samples) - min(price_samples), preferred_price * 0.35, 25.0)

    return UserPreferenceProfile(
        excluded_product_ids=excluded_product_ids,
        purchased_category_ids=purchased_category_ids,
        cart_category_ids=cart_category_ids,
        purchased_brands=purchased_brands,
        cart_brands=cart_brands,
        category_preferences=category_preferences,
        brand_preferences=brand_preferences,
        token_preferences=token_preferences,
        preferred_price=preferred_price,
        price_spread=price_spread,
    )


def _apply_behavior_signal(
    product: BehaviorSignalProduct,
    source_weight: float,
    category_preferences: dict[int, float],
    brand_preferences: dict[str, float],
    token_preferences: dict[str, float],
    category_set: set[int],
    brand_set: set[str],
) -> float:
    weight = source_weight * max(product.quantity, 1)

    if product.category_id is not None:
        category_set.add(product.category_id)
        category_preferences[product.category_id] = category_preferences.get(product.category_id, 0.0) + weight

    normalized_brand = _normalize_text(product.brand)
    if normalized_brand:
        brand_set.add(normalized_brand)
        brand_preferences[normalized_brand] = brand_preferences.get(normalized_brand, 0.0) + weight

    for token in _tokenize(product.name):
        token_preferences[token] = token_preferences.get(token, 0.0) + weight

    for token in _tokenize(product.description or ""):
        token_preferences[token] = token_preferences.get(token, 0.0) + (weight * DESCRIPTION_TOKEN_WEIGHT)

    return weight


def _score_candidate(reference: CatalogProduct, candidate: CatalogProduct) -> CandidateScore:
    same_category = (
        reference.category_id is not None
        and candidate.category_id is not None
        and reference.category_id == candidate.category_id
    )
    normalized_reference_brand = _normalize_text(reference.brand)
    normalized_candidate_brand = _normalize_text(candidate.brand)
    same_brand = bool(
        normalized_reference_brand and normalized_reference_brand == normalized_candidate_brand
    )
    name_overlap = _keyword_overlap(_tokenize(reference.name), _tokenize(candidate.name))
    description_overlap = _keyword_overlap(
        _tokenize(reference.description or ""),
        _tokenize(candidate.description or ""),
    )
    price_similarity = _price_similarity(reference.price, candidate.price)
    in_stock_bonus = 1.0 if candidate.in_stock else 0.0

    total_score = (
        (PRODUCT_CATEGORY_WEIGHT if same_category else 0.0)
        + (PRODUCT_BRAND_WEIGHT if same_brand else 0.0)
        + (PRODUCT_NAME_WEIGHT * name_overlap)
        + (PRODUCT_DESCRIPTION_WEIGHT * description_overlap)
        + (PRODUCT_PRICE_WEIGHT * price_similarity)
        + (PRODUCT_STOCK_WEIGHT * in_stock_bonus)
    )

    return CandidateScore(
        product=candidate,
        total_score=min(round(total_score, 6), 1.0),
        same_category=same_category,
        same_brand=same_brand,
        name_overlap=name_overlap,
        description_overlap=description_overlap,
        price_similarity=price_similarity,
        in_stock_bonus=in_stock_bonus,
    )


def _score_personalized_candidate(
    profile: UserPreferenceProfile,
    candidate: CatalogProduct,
) -> PersonalizedCandidateScore:
    category_preference = _preference_strength(
        profile.category_preferences,
        candidate.category_id,
    )
    normalized_brand = _normalize_text(candidate.brand)
    brand_preference = _preference_strength(
        profile.brand_preferences,
        normalized_brand,
    )
    text_similarity = _profile_keyword_similarity(
        profile.token_preferences,
        _tokenize(candidate.name) | _tokenize(candidate.description or ""),
    )
    price_similarity = _preference_price_similarity(
        profile.preferred_price,
        profile.price_spread,
        candidate.price,
    )
    in_stock_bonus = 1.0 if candidate.in_stock else 0.0

    total_score = (
        (PERSONAL_CATEGORY_WEIGHT * category_preference)
        + (PERSONAL_BRAND_WEIGHT * brand_preference)
        + (PERSONAL_PRICE_WEIGHT * price_similarity)
        + (PERSONAL_TEXT_WEIGHT * text_similarity)
        + (PERSONAL_STOCK_WEIGHT * in_stock_bonus)
    )

    return PersonalizedCandidateScore(
        product=candidate,
        total_score=min(round(total_score, 6), 1.0),
        category_preference=category_preference,
        brand_preference=brand_preference,
        price_similarity=price_similarity,
        text_similarity=text_similarity,
        in_stock_bonus=in_stock_bonus,
        matches_purchased_category=(
            candidate.category_id is not None and candidate.category_id in profile.purchased_category_ids
        ),
        matches_purchased_brand=bool(normalized_brand and normalized_brand in profile.purchased_brands),
        matches_cart_category=(
            candidate.category_id is not None and candidate.category_id in profile.cart_category_ids
        ),
        matches_cart_brand=bool(normalized_brand and normalized_brand in profile.cart_brands),
    )


def _build_catalog_reason(candidate: CandidateScore) -> str:
    if candidate.same_category and candidate.same_brand:
        return "Same category and similar brand"

    if candidate.same_category and candidate.name_overlap >= 0.35:
        return "Same category and similar title keywords"

    if candidate.same_category and candidate.description_overlap >= 0.25:
        return "Same category with overlapping description terms"

    if candidate.same_brand and candidate.name_overlap >= 0.25:
        return "Similar brand and title keywords"

    if candidate.name_overlap >= 0.25 and candidate.price_similarity >= 0.6:
        return "Similar title keywords and nearby price range"

    if candidate.same_category and candidate.price_similarity >= 0.6:
        return "Same category with a nearby price range"

    if candidate.description_overlap >= 0.25 and candidate.price_similarity >= 0.6:
        return "Overlapping description terms and nearby price range"

    if candidate.same_category:
        return "Same category with comparable catalog details"

    if candidate.same_brand:
        return "Similar brand with related catalog details"

    if candidate.name_overlap >= 0.25:
        return "Similar title keywords"

    if candidate.description_overlap >= 0.25:
        return "Overlapping description terms"

    if candidate.price_similarity >= 0.75:
        return "Nearby price range and current availability"

    return "Comparable catalog attributes"


def _build_personalized_reason(candidate: PersonalizedCandidateScore) -> str:
    if (
        candidate.matches_cart_category or candidate.matches_cart_brand
    ) and candidate.price_similarity >= 0.5:
        return "Similar to items in your cart"

    if candidate.matches_cart_category or candidate.matches_cart_brand:
        return "Inspired by items in your cart"

    if candidate.matches_purchased_category and candidate.matches_purchased_brand:
        return "Based on your previous purchases"

    if candidate.matches_purchased_category and candidate.price_similarity >= 0.55:
        return "Matches your preferred category and price range"

    if candidate.matches_purchased_brand and candidate.text_similarity >= 0.2:
        return "Matches brands and styles you shop for"

    if candidate.category_preference >= 0.45 and candidate.price_similarity >= 0.55:
        return "Matches your preferred category and price range"

    if candidate.text_similarity >= 0.25:
        return "Matches styles from your shopping activity"

    if candidate.price_similarity >= 0.7:
        return "Close to your usual price range"

    return "Based on your shopping activity"


def _tokenize(value: str) -> set[str]:
    return {
        token
        for token in re.findall(r"\w+", value.lower(), flags=re.UNICODE)
        if len(token) > 1
    }


def _keyword_overlap(reference_tokens: set[str], candidate_tokens: set[str]) -> float:
    if not reference_tokens or not candidate_tokens:
        return 0.0

    overlap = reference_tokens & candidate_tokens
    return len(overlap) / max(min(len(reference_tokens), len(candidate_tokens)), 1)


def _profile_keyword_similarity(profile_tokens: dict[str, float], candidate_tokens: set[str]) -> float:
    if not profile_tokens or not candidate_tokens:
        return 0.0

    matched_weight = sum(profile_tokens.get(token, 0.0) for token in candidate_tokens)
    if matched_weight <= 0:
        return 0.0

    top_weights = sorted(profile_tokens.values(), reverse=True)[: min(len(candidate_tokens), len(profile_tokens))]
    max_possible_weight = sum(top_weights)
    if max_possible_weight <= 0:
        return 0.0

    return min(matched_weight / max_possible_weight, 1.0)


def _price_similarity(reference_price: float | None, candidate_price: float | None) -> float:
    if reference_price is None or candidate_price is None:
        return 0.0

    baseline = max(abs(reference_price), abs(candidate_price), 1.0)
    difference_ratio = abs(reference_price - candidate_price) / baseline
    return max(0.0, 1.0 - difference_ratio)


def _preference_price_similarity(
    preferred_price: float | None,
    price_spread: float,
    candidate_price: float | None,
) -> float:
    if preferred_price is None or candidate_price is None or price_spread <= 0:
        return 0.0

    difference_ratio = abs(candidate_price - preferred_price) / price_spread
    return max(0.0, 1.0 - difference_ratio)


def _preference_strength(
    preferences: dict[PreferenceKey, float],
    key: PreferenceKey | None,
) -> float:
    if key is None or not preferences:
        return 0.0

    max_weight = max(preferences.values(), default=0.0)
    if max_weight <= 0:
        return 0.0

    return min(preferences.get(key, 0.0) / max_weight, 1.0)


def _normalize_text(value: str | None) -> str:
    return (value or "").strip().lower()
