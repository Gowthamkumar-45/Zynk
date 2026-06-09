from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from . import auth as auth_views
from .admin_api import AdminOrderViewSet, AdminProductViewSet, dashboard_stats
from .views import (
    CategoryViewSet,
    ContactMessageViewSet,
    OrderViewSet,
    ProductViewSet,
    ReviewViewSet,
    brands,
    my_orders,
    track_order,
)

router = DefaultRouter()
router.register("categories", CategoryViewSet, basename="category")
router.register("products", ProductViewSet, basename="product")
router.register("orders", OrderViewSet, basename="order")
router.register("contact", ContactMessageViewSet, basename="contact")
router.register("reviews", ReviewViewSet, basename="review")
router.register("admin/products", AdminProductViewSet, basename="admin-product")
router.register("admin/orders", AdminOrderViewSet, basename="admin-order")

urlpatterns = [
    path("", include(router.urls)),
    # auth
    path("auth/register/", auth_views.register, name="register"),
    path("auth/login/", auth_views.login, name="login"),
    path("auth/me/", auth_views.me, name="me"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    # catalogue extras
    path("brands/", brands, name="brands"),
    # account
    path("my-orders/", my_orders, name="my-orders"),
    path("track-order/", track_order, name="track-order"),
    # admin dashboard
    path("admin/stats/", dashboard_stats, name="admin-stats"),
]
