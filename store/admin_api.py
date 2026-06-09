from django.db.models import Sum
from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response

from .models import ContactMessage, Order, Product
from .serializers import AdminProductSerializer, OrderSerializer


@api_view(["GET"])
@permission_classes([IsAdminUser])
def dashboard_stats(request):
    orders = Order.objects.all()
    paid = orders.exclude(status="cancelled")
    revenue = paid.aggregate(total=Sum("total_amount"))["total"] or 0

    status_counts = {}
    for row in orders.values("status"):
        status_counts[row["status"]] = status_counts.get(row["status"], 0) + 1

    recent = OrderSerializer(orders.order_by("-created_at")[:6], many=True).data
    low_stock = AdminProductSerializer(
        Product.objects.filter(is_active=True).order_by("stock")[:5], many=True
    ).data

    return Response(
        {
            "total_products": Product.objects.count(),
            "total_orders": orders.count(),
            "total_revenue": revenue,
            "total_messages": ContactMessage.objects.count(),
            "status_counts": status_counts,
            "recent_orders": recent,
            "low_stock": low_stock,
        }
    )


class AdminProductViewSet(viewsets.ModelViewSet):
    """Full CRUD over products — staff only."""

    queryset = Product.objects.select_related("category").all()
    serializer_class = AdminProductSerializer
    permission_classes = [IsAdminUser]


class AdminOrderViewSet(viewsets.ModelViewSet):
    """List / inspect / update order status — staff only."""

    queryset = Order.objects.prefetch_related("items").all()
    serializer_class = OrderSerializer
    permission_classes = [IsAdminUser]
    http_method_names = ["get", "patch", "head", "options"]
