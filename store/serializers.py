from rest_framework import serializers

from .models import (
    Category,
    ContactMessage,
    Order,
    OrderItem,
    Product,
    Review,
)


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(source="products.count", read_only=True)

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description", "icon", "product_count"]


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    final_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    in_stock = serializers.BooleanField(read_only=True)
    image = serializers.SerializerMethodField()
    review_count = serializers.IntegerField(source="reviews.count", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "brand",
            "short_description",
            "description",
            "price",
            "discount_price",
            "final_price",
            "image",
            "stock",
            "in_stock",
            "rating",
            "review_count",
            "is_featured",
            "category",
            "category_name",
            "category_slug",
        ]

    def get_image(self, obj):
        request = self.context.get("request")
        if obj.image:
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or ""


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    subtotal = serializers.DecimalField(
        max_digits=12, decimal_places=2, read_only=True
    )

    class Meta:
        model = OrderItem
        fields = ["id", "product", "product_name", "price", "quantity", "subtotal"]
        read_only_fields = ["price"]


class OrderCreateItemSerializer(serializers.Serializer):
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.all())
    quantity = serializers.IntegerField(min_value=1)


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "address",
            "city",
            "postal_code",
            "total_amount",
            "status",
            "payment_id",
            "created_at",
            "items",
        ]
        read_only_fields = ["total_amount", "created_at"]


class OrderCreateSerializer(serializers.ModelSerializer):
    items = OrderCreateItemSerializer(many=True, write_only=True)
    payment_id = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "address",
            "city",
            "postal_code",
            "payment_id",
            "items",
        ]

    def create(self, validated_data):
        items_data = validated_data.pop("items")
        request = self.context.get("request")
        if request and request.user and request.user.is_authenticated:
            validated_data["user"] = request.user
        order = Order.objects.create(**validated_data)
        total = 0
        for item in items_data:
            product = item["product"]
            quantity = item["quantity"]
            price = product.final_price
            OrderItem.objects.create(
                order=order, product=product, price=price, quantity=quantity
            )
            total += price * quantity
            # decrement stock
            product.stock = max(0, product.stock - quantity)
            product.save(update_fields=["stock"])
        order.total_amount = total
        order.status = "confirmed"
        order.save(update_fields=["total_amount", "status"])
        return order


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "name", "email", "subject", "message", "created_at"]
        read_only_fields = ["created_at"]


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ["id", "product", "name", "rating", "comment", "created_at"]
        read_only_fields = ["created_at", "name"]


class AdminProductSerializer(serializers.ModelSerializer):
    """Full read/write product serializer for the admin dashboard."""

    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "brand",
            "short_description",
            "description",
            "price",
            "discount_price",
            "image_url",
            "stock",
            "rating",
            "is_featured",
            "is_active",
            "category",
            "category_name",
        ]
        read_only_fields = ["slug"]
