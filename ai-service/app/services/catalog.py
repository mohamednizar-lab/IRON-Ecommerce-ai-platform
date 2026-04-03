from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urljoin
from urllib.request import Request, urlopen

from app.config import get_settings


AI_SERVICE_KEY_HEADER = "X-AI-Service-Key"


class CatalogUnavailableError(RuntimeError):
    pass


class BehaviorUnavailableError(RuntimeError):
    pass


@dataclass(frozen=True)
class CatalogProduct:
    product_id: int
    name: str
    brand: str | None
    description: str | None
    price: float | None
    stock: int
    category_id: int | None

    @property
    def in_stock(self) -> bool:
        return self.stock > 0


@dataclass(frozen=True)
class BehaviorSignalProduct:
    product_id: int
    name: str
    brand: str | None
    description: str | None
    price: float | None
    category_id: int | None
    quantity: int


@dataclass(frozen=True)
class UserBehaviorContext:
    user_id: str
    purchased_products: list[BehaviorSignalProduct]
    cart_products: list[BehaviorSignalProduct]


def fetch_catalog_products() -> list[CatalogProduct]:
    settings = get_settings()
    payload = _fetch_backend_json(
        settings.catalog_products_path,
        CatalogUnavailableError,
        "Catalog-based recommendations",
    )

    items = _extract_list_payload(payload, "Catalog-based recommendations require the catalog API to return a product list.")
    products = [_normalize_catalog_product(item) for item in items]
    return [product for product in products if product is not None]


def fetch_user_behavior_context(user_id: str | int) -> UserBehaviorContext:
    settings = get_settings()
    payload = _fetch_backend_json(
        settings.recommendation_user_context_path,
        BehaviorUnavailableError,
        "Personalized recommendations",
        query={"userId": str(user_id)},
    )

    if not isinstance(payload, dict):
        raise BehaviorUnavailableError(
            "Personalized recommendations require the behavior context API to return an object payload."
        )

    return UserBehaviorContext(
        user_id=str(payload.get("userId", user_id)),
        purchased_products=_normalize_behavior_products(
            payload.get("purchasedProducts", payload.get("PurchasedProducts"))
        ),
        cart_products=_normalize_behavior_products(
            payload.get("cartProducts", payload.get("CartProducts"))
        ),
    )


def _fetch_backend_json(
    path: str,
    error_type: type[RuntimeError],
    feature_name: str,
    query: dict[str, str] | None = None,
) -> Any:
    settings = get_settings()

    if not settings.catalog_api_base_url:
        raise error_type(
            f"{feature_name} are unavailable because the backend catalog base URL is not configured."
        )

    endpoint = urljoin(settings.catalog_api_base_url, path)
    if query:
        endpoint = f"{endpoint}?{urlencode(query)}"

    request = _build_backend_request(endpoint)

    try:
        with urlopen(request, timeout=settings.catalog_timeout_seconds) as response:
            return json.load(response)
    except HTTPError as exc:
        raise error_type(
            f"{feature_name} are unavailable because the backend API returned HTTP {exc.code}."
        ) from exc
    except URLError as exc:
        raise error_type(
            f"{feature_name} are unavailable because the backend API could not be reached."
        ) from exc
    except TimeoutError as exc:
        raise error_type(
            f"{feature_name} timed out while loading backend data."
        ) from exc
    except json.JSONDecodeError as exc:
        raise error_type(
            f"{feature_name} are unavailable because the backend API returned unreadable JSON."
        ) from exc


def _build_backend_request(endpoint: str) -> Request:
    settings = get_settings()
    headers = {"Accept": "application/json"}

    if settings.backend_api_key:
        headers[AI_SERVICE_KEY_HEADER] = settings.backend_api_key

    return Request(endpoint, headers=headers)


def _extract_list_payload(payload: Any, error_message: str) -> list[Any]:
    if isinstance(payload, list):
        return payload

    if isinstance(payload, dict):
        for key in ("items", "Items", "data"):
            value = payload.get(key)
            if isinstance(value, list):
                return value

            if isinstance(value, dict):
                nested_items = value.get("items") or value.get("Items")
                if isinstance(nested_items, list):
                    return nested_items

    raise CatalogUnavailableError(error_message)


def _normalize_catalog_product(item: Any) -> CatalogProduct | None:
    if not isinstance(item, dict):
        return None

    product_id = _as_int(item.get("id", item.get("Id", item.get("productId", item.get("ProductId")))))
    name = _as_string(item.get("name", item.get("Name", item.get("productName", item.get("ProductName")))))

    if product_id is None or not name:
        return None

    return CatalogProduct(
        product_id=product_id,
        name=name,
        brand=_as_optional_string(item.get("brand", item.get("Brand"))),
        description=_as_optional_string(item.get("description", item.get("Description"))),
        price=_as_float(item.get("price", item.get("Price"))),
        stock=_as_int(item.get("stock", item.get("Stock", item.get("stockCount", item.get("StockCount"))))) or 0,
        category_id=_as_int(item.get("categoryId", item.get("CategoryId"))),
    )


def _normalize_behavior_products(value: Any) -> list[BehaviorSignalProduct]:
    if not isinstance(value, list):
        return []

    products = [_normalize_behavior_product(item) for item in value]
    return [product for product in products if product is not None]


def _normalize_behavior_product(item: Any) -> BehaviorSignalProduct | None:
    if not isinstance(item, dict):
        return None

    product_id = _as_int(item.get("productId", item.get("ProductId", item.get("id", item.get("Id")))))
    name = _as_string(item.get("name", item.get("Name", item.get("productName", item.get("ProductName")))))

    if product_id is None or not name:
        return None

    return BehaviorSignalProduct(
        product_id=product_id,
        name=name,
        brand=_as_optional_string(item.get("brand", item.get("Brand"))),
        description=_as_optional_string(item.get("description", item.get("Description"))),
        price=_as_float(item.get("price", item.get("Price"))),
        category_id=_as_int(item.get("categoryId", item.get("CategoryId"))),
        quantity=max(_as_int(item.get("quantity", item.get("Quantity"))) or 1, 1),
    )


def _as_string(value: Any) -> str:
    if value is None:
        return ""

    return str(value).strip()


def _as_optional_string(value: Any) -> str | None:
    normalized = _as_string(value)
    return normalized or None


def _as_int(value: Any) -> int | None:
    if value is None or value == "":
        return None

    try:
        return int(value)
    except (TypeError, ValueError):
        return None


def _as_float(value: Any) -> float | None:
    if value is None or value == "":
        return None

    try:
        return float(value)
    except (TypeError, ValueError):
        return None
