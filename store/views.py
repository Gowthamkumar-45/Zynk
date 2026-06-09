from django.db.models import Avg, Count
from rest_framework import mixins, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import Category, ContactMessage, Order, Product, Review
from .serializers import (
    CategorySerializer,
    ContactMessageSerializer,
    OrderCreateSerializer,
    OrderSerializer,
    ProductSerializer,
    ReviewSerializer,
)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    lookup_field = "slug"


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProductSerializer
    lookup_field = "slug"

    def get_queryset(self):
        qs = Product.objects.filter(is_active=True).select_related("category")
        params = self.request.query_params

        category = params.get("category")
        if category:
            qs = qs.filter(category__slug=category)

        brand = params.get("brand")
        if brand:
            qs = qs.filter(brand__iexact=brand)

        search = params.get("search")
        if search:
            qs = qs.filter(name__icontains=search)

        if params.get("featured") in ("1", "true", "True"):
            qs = qs.filter(is_featured=True)

        if params.get("on_sale") in ("1", "true", "True"):
            qs = qs.filter(discount_price__isnull=False)

        min_price = params.get("min_price")
        if min_price:
            qs = qs.filter(price__gte=min_price)
        max_price = params.get("max_price")
        if max_price:
            qs = qs.filter(price__lte=max_price)

        ordering = params.get("ordering")
        allowed = {
            "price": "price",
            "-price": "-price",
            "rating": "-rating",
            "newest": "-created_at",
            "name": "name",
        }
        if ordering in allowed:
            qs = qs.order_by(allowed[ordering])
        return qs

    @action(detail=False, methods=["get"])
    def featured(self, request):
        qs = self.get_queryset().filter(is_featured=True)[:8]
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)


class OrderViewSet(
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    queryset = Order.objects.all()

    def get_serializer_class(self):
        if self.action == "create":
            return OrderCreateSerializer
        return OrderSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(
            OrderSerializer(order, context={"request": request}).data, status=201
        )


class ContactMessageViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer


class ReviewViewSet(
    mixins.ListModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet
):
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.action == "create":
            return [IsAuthenticated()]
        return [AllowAny()]

    def get_queryset(self):
        qs = Review.objects.select_related("product")
        product = self.request.query_params.get("product")
        if product:
            qs = qs.filter(product_id=product)
        return qs

    def perform_create(self, serializer):
        user = self.request.user
        name = (user.first_name or user.username) if user.is_authenticated else "Guest"
        review = serializer.save(user=user if user.is_authenticated else None, name=name)
        # recompute the product's average rating
        product = review.product
        avg = product.reviews.aggregate(a=Avg("rating"))["a"] or review.rating
        product.rating = round(avg, 1)
        product.save(update_fields=["rating"])


@api_view(["GET"])
@permission_classes([AllowAny])
def brands(request):
    rows = (
        Product.objects.filter(is_active=True)
        .exclude(brand="")
        .values("brand")
        .annotate(count=Count("id"))
        .order_by("brand")
    )
    return Response([{"name": r["brand"], "count": r["count"]} for r in rows])


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_orders(request):
    orders = request.user.orders.prefetch_related("items").all()
    return Response(OrderSerializer(orders, many=True, context={"request": request}).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def track_order(request):
    order_id = request.query_params.get("id")
    email = (request.query_params.get("email") or "").strip().lower()
    if not order_id or not email:
        return Response({"detail": "Order id and email are required."}, status=400)
    order = Order.objects.filter(id=order_id, email__iexact=email).first()
    if not order:
        return Response(
            {"detail": "No matching order found. Check the id and email."}, status=404
        )
    return Response(OrderSerializer(order, context={"request": request}).data)
