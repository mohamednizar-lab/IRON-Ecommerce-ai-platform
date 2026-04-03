using System.Text;
using FinalProj.Data;
using FinalProj.Models;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using SmartE_Commerce.Extensions;
using SmartE_Commerce_Business;
using SmartE_Commerce_Data;

namespace SmartE_Commerce
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            builder.Services.AddService(builder.Configuration).AddBusinessLogicServices();
            builder.Services.AddAiIntegration(builder.Configuration);
            builder.Services.AddControllers();
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddHealthChecks();
            builder.Services.AddProblemDetails();

            builder.Services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

                options.AddFixedWindowLimiter("auth", limiterOptions =>
                {
                    limiterOptions.PermitLimit = 5;
                    limiterOptions.Window = TimeSpan.FromMinutes(1);
                    limiterOptions.QueueLimit = 0;
                });

                options.AddFixedWindowLimiter("api", limiterOptions =>
                {
                    limiterOptions.PermitLimit = 120;
                    limiterOptions.Window = TimeSpan.FromMinutes(1);
                    limiterOptions.QueueLimit = 0;
                });

                options.AddFixedWindowLimiter("upload", limiterOptions =>
                {
                    limiterOptions.PermitLimit = 20;
                    limiterOptions.Window = TimeSpan.FromMinutes(10);
                    limiterOptions.QueueLimit = 0;
                });
            });

            builder.Services.AddSwaggerGen(options =>
            {
                options.SwaggerDoc("v1", new OpenApiInfo
                {
                    Title = "IRONA Commerce API",
                    Version = "v1",
                    Description = "Production commerce API"
                });

                options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
                {
                    Name = "Authorization",
                    Type = SecuritySchemeType.ApiKey,
                    Scheme = "Bearer",
                    BearerFormat = "JWT",
                    In = ParameterLocation.Header,
                    Description = "Enter 'Bearer' followed by a space and your JWT token."
                });

                options.AddSecurityRequirement(new OpenApiSecurityRequirement
                {
                    {
                        new OpenApiSecurityScheme
                        {
                            Reference = new OpenApiReference
                            {
                                Type = ReferenceType.SecurityScheme,
                                Id = "Bearer"
                            }
                        },
                        Array.Empty<string>()
                    }
                });
            });

            var jwtSettings = builder.Configuration.GetSection("JWT");
            var secretKey = jwtSettings["SecretKey"];
            var issuer = jwtSettings["Issuer"];
            var audience = jwtSettings["Audience"];
            var cookieName = jwtSettings["CookieName"] ?? "irona_auth";

            if (string.IsNullOrWhiteSpace(secretKey) ||
                string.IsNullOrWhiteSpace(issuer) ||
                string.IsNullOrWhiteSpace(audience))
            {
                throw new InvalidOperationException(
                    "JWT configuration is incomplete. Configure JWT__SecretKey, JWT__Issuer, and JWT__Audience.");
            }

            builder.Services
                .AddAuthentication(options =>
                {
                    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
                })
                .AddJwtBearer(options =>
                {
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidateAudience = true,
                        ValidateLifetime = true,
                        ValidateIssuerSigningKey = true,
                        ClockSkew = TimeSpan.Zero,
                        ValidIssuer = issuer,
                        ValidAudience = audience,
                        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey))
                    };

                    options.Events = new JwtBearerEvents
                    {
                        OnMessageReceived = context =>
                        {
                            if (context.Request.Cookies.TryGetValue(cookieName, out var token))
                            {
                                context.Token = token;
                            }

                            return Task.CompletedTask;
                        }
                    };
                });

            builder.Services.AddAuthorization();

            var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
                                 ?? (builder.Environment.IsDevelopment()
                                     ? new[] { "http://localhost:5173", "http://localhost:3000" }
                                     : Array.Empty<string>());

            builder.Services.AddCors(options =>
            {
                options.AddPolicy("AllowFrontend", policy =>
                {
                    if (allowedOrigins.Length > 0)
                    {
                        policy.WithOrigins(allowedOrigins)
                              .AllowAnyHeader()
                              .AllowAnyMethod()
                              .AllowCredentials();
                    }
                });
            });

            builder.Services.Configure<ForwardedHeadersOptions>(options =>
            {
                options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
            });

            var app = builder.Build();

            app.UseExceptionHandler(exceptionHandlerApp =>
            {
                exceptionHandlerApp.Run(async context =>
                {
                    var problem = new ProblemDetails
                    {
                        Status = StatusCodes.Status500InternalServerError,
                        Title = "Unexpected server error",
                        Detail = "An unexpected error occurred. Please try again later."
                    };

                    problem.Extensions["traceId"] = context.TraceIdentifier;

                    context.Response.StatusCode = StatusCodes.Status500InternalServerError;
                    context.Response.ContentType = "application/problem+json";

                    await context.Response.WriteAsJsonAsync(problem);
                });
            });

            app.UseForwardedHeaders();

            if (!app.Environment.IsDevelopment())
            {
                app.UseHsts();
            }

            var enableSwagger = app.Environment.IsDevelopment() ||
                                builder.Configuration.GetValue<bool>("Swagger:Enabled");

            if (enableSwagger)
            {
                app.UseSwagger();
                app.UseSwaggerUI(options =>
                {
                    options.SwaggerEndpoint("/swagger/v1/swagger.json", "IRONA Commerce API v1");
                    options.RoutePrefix = "swagger";
                });
            }

            app.Use(async (context, next) =>
            {
                context.Response.Headers["X-Content-Type-Options"] = "nosniff";
                context.Response.Headers["X-Frame-Options"] = "DENY";
                context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
                context.Response.Headers["X-Permitted-Cross-Domain-Policies"] = "none";
                context.Response.Headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
                context.Response.Headers["Content-Security-Policy"] =
                    "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self';";

                await next();
            });

            app.UseHttpsRedirection();
            app.UseStaticFiles();
            app.UseCors("AllowFrontend");
            app.UseRateLimiter();
            app.UseAuthentication();
            app.UseAuthorization();

            app.MapControllers().RequireRateLimiting("api");
            app.MapHealthChecks("/health");

            await SeedReferenceDataAsync(app);
            await BootstrapAdminAsync(app, builder.Configuration);

            await app.RunAsync();
        }

        private static async Task SeedReferenceDataAsync(WebApplication app)
        {
            using var scope = app.Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ECContext>();

            var defaultRoles = new[] { "Admin", "Customer" };

            foreach (var roleName in defaultRoles)
            {
                var exists = await db.UserRoles.AnyAsync(role =>
                    role.UserRoleName != null &&
                    role.UserRoleName.ToLower() == roleName.ToLower());

                if (!exists)
                {
                    db.UserRoles.Add(new UserRole
                    {
                        UserRoleName = roleName
                    });
                }
            }

            var defaultStatuses = new[]
            {
                "Pending",
                "Confirmed",
                "Processing",
                "Shipped",
                "Delivered",
                "Cancelled",
                "payment_pending",
                "payment_confirmed",
                "Rejected",
                "Refunded"
            };

            foreach (var statusName in defaultStatuses)
            {
                var exists = await db.OrderStatuses.AnyAsync(status =>
                    status.OrderStatusName != null &&
                    status.OrderStatusName.ToLower() == statusName.ToLower());

                if (!exists)
                {
                    db.OrderStatuses.Add(new OrderStatus
                    {
                        OrderStatusName = statusName
                    });
                }
            }

            await db.SaveChangesAsync();
        }

        private static async Task BootstrapAdminAsync(WebApplication app, IConfiguration configuration)
        {
            if (!configuration.GetValue<bool>("AdminBootstrap:Enabled"))
            {
                return;
            }

            var email = configuration["AdminBootstrap:Email"];
            var password = configuration["AdminBootstrap:Password"];

            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
            {
                return;
            }

            using var scope = app.Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ECContext>();

            var normalizedEmail = email.Trim();

            var existingUser = await db.Users.AnyAsync(user => user.Email == normalizedEmail);
            if (existingUser)
            {
                return;
            }

            var adminRole = await db.UserRoles.FirstOrDefaultAsync(role =>
                role.UserRoleName != null &&
                role.UserRoleName.ToLower() == "admin");

            if (adminRole == null)
            {
                adminRole = new UserRole
                {
                    UserRoleName = "Admin"
                };

                db.UserRoles.Add(adminRole);
                await db.SaveChangesAsync();
            }

            db.Users.Add(new User
            {
                FirstName = configuration["AdminBootstrap:FirstName"] ?? "Admin",
                LastName = configuration["AdminBootstrap:LastName"] ?? "User",
                Email = normalizedEmail,
                Password = BCrypt.Net.BCrypt.HashPassword(password),
                Phone = configuration["AdminBootstrap:Phone"] ?? "+200000000000",
                UserRoleId = adminRole.UserRoleId
            });

            await db.SaveChangesAsync();
        }
    }
}
