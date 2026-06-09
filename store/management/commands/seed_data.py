"""Populate the database with demo cricket-kit catalogue data.

Run with:  python manage.py seed_data
Use --flush to wipe existing catalogue first.
"""

from django.core.management.base import BaseCommand

from store.models import Category, Product

CATEGORIES = [
    ("Cricket Bats", "bats", "🏏", "English & Kashmir willow bats for every level of play."),
    ("Cricket Balls", "balls", "🔴", "Leather and practice balls built to last."),
    ("Batting Gear", "batting-gear", "🧤", "Gloves, pads and guards for confident batting."),
    ("Protective Gear", "protective-gear", "🪖", "Helmets and guards that keep you safe."),
    ("Kit Bags", "kit-bags", "🎒", "Spacious wheelie and duffle kit bags."),
    ("Footwear", "footwear", "👟", "Spikes and rubber-sole cricket shoes."),
    ("Apparel", "apparel", "👕", "Match jerseys, trousers and training wear."),
    ("Accessories", "accessories", "🧰", "Grips, cones, stumps and training aids."),
]

# (category_slug, name, brand, short, price, discount, rating, stock, featured, image)
PRODUCTS = [
    ("bats", "Pro Players English Willow Bat", "ZNYK Pro", "Grade 1 English willow, full size SH.", 18999, 15999, 4.9, 25, True,
     "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=80"),
    ("bats", "Kashmir Willow Power Bat", "ZNYK", "All-round Kashmir willow for club cricket.", 5499, 4299, 4.6, 60, True,
     "https://images.unsplash.com/photo-1593766827228-8737b4534aa6?auto=format&fit=crop&w=800&q=80"),
    ("bats", "Junior Scholar Bat (Size 5)", "ZNYK Youth", "Lightweight bat tuned for young players.", 2999, None, 4.5, 40, False,
     "https://images.unsplash.com/photo-1624880357913-a8539238245b?auto=format&fit=crop&w=800&q=80"),
    ("balls", "Premium Leather Match Ball", "ZNYK", "4-piece hand-stitched red leather ball.", 1499, 1199, 4.8, 120, True,
     "https://images.unsplash.com/photo-1607734834519-d8576ae60ea6?auto=format&fit=crop&w=800&q=80"),
    ("balls", "Pink Day-Night Leather Ball", "ZNYK", "Premium pink ball for night fixtures.", 1699, None, 4.7, 80, False,
     "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80"),
    ("balls", "Practice Tennis Cricket Ball (Pack of 6)", "ZNYK", "Heavy tennis balls for tape-ball cricket.", 599, 449, 4.4, 200, False,
     "https://images.unsplash.com/photo-1593341646782-e0b495cff86d?auto=format&fit=crop&w=800&q=80"),
    ("batting-gear", "Test Batting Gloves", "ZNYK Pro", "Sausage-finger gloves with premium padding.", 2499, 1999, 4.7, 70, True,
     "https://images.unsplash.com/photo-1593786267097-3c9b5f1f1f1f?auto=format&fit=crop&w=800&q=80"),
    ("batting-gear", "Players Batting Pads", "ZNYK", "Lightweight pads with high-density foam.", 3299, 2799, 4.6, 55, False,
     "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=800&q=80"),
    ("batting-gear", "Thigh Guard Combo Set", "ZNYK", "Inner thigh + main thigh protection set.", 1299, None, 4.5, 90, False,
     "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80"),
    ("protective-gear", "Steel Grille Cricket Helmet", "ZNYK Guard", "ICC-approved helmet with steel grille.", 3999, 3299, 4.8, 45, True,
     "https://images.unsplash.com/photo-1531891437562-4301cf35b7e4?auto=format&fit=crop&w=800&q=80"),
    ("protective-gear", "Chest & Arm Guard Set", "ZNYK Guard", "Breathable body protection for fast bowling.", 1799, None, 4.4, 65, False,
     "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80"),
    ("kit-bags", "Pro Wheelie Kit Bag", "ZNYK", "Large wheelie bag fits a full senior kit.", 4599, 3799, 4.7, 35, True,
     "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80"),
    ("kit-bags", "Duffle Cricket Bag", "ZNYK", "Compact duffle for match-day essentials.", 2299, 1899, 4.5, 50, False,
     "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=800&q=80"),
    ("footwear", "Spike Cricket Shoes", "ZNYK Sprint", "Metal-spike shoes for maximum grip.", 4299, 3499, 4.6, 48, True,
     "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"),
    ("footwear", "Rubber Sole Trainers", "ZNYK Sprint", "All-surface rubber-sole cricket trainers.", 2799, None, 4.4, 75, False,
     "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80"),
    ("apparel", "Pro Match Jersey", "ZNYK", "Moisture-wicking coloured match jersey.", 1599, 1199, 4.6, 110, True,
     "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=800&q=80"),
    ("apparel", "Whites Cricket Trousers", "ZNYK", "Classic test whites with stretch waistband.", 1399, None, 4.5, 95, False,
     "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80"),
    ("accessories", "Bat Grip Cones (Pack of 3)", "ZNYK", "Anti-slip replacement grips, assorted colours.", 299, 199, 4.5, 300, False,
     "https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=800&q=80"),
    ("accessories", "Spring Return Stumps Set", "ZNYK", "Heavy-duty stumps with spring return base.", 2199, 1799, 4.7, 40, True,
     "https://images.unsplash.com/photo-1540379708242-14a809bef941?auto=format&fit=crop&w=800&q=80"),
    ("accessories", "Boundary Training Cones (Set of 20)", "ZNYK", "Bright cones for fielding & fitness drills.", 699, None, 4.4, 150, False,
     "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80"),
]


class Command(BaseCommand):
    help = "Seed the database with demo cricket-kit data."

    def add_arguments(self, parser):
        parser.add_argument(
            "--flush",
            action="store_true",
            help="Delete existing products and categories first.",
        )

    def handle(self, *args, **options):
        if options["flush"]:
            Product.objects.all().delete()
            Category.objects.all().delete()
            self.stdout.write(self.style.WARNING("Cleared existing catalogue."))

        cat_map = {}
        for name, slug, icon, desc in CATEGORIES:
            cat, _ = Category.objects.get_or_create(
                slug=slug,
                defaults={"name": name, "icon": icon, "description": desc},
            )
            cat_map[slug] = cat

        created = 0
        for (
            cat_slug,
            name,
            brand,
            short,
            price,
            discount,
            rating,
            stock,
            featured,
            image,
        ) in PRODUCTS:
            obj, was_created = Product.objects.get_or_create(
                name=name,
                defaults={
                    "category": cat_map[cat_slug],
                    "brand": brand,
                    "short_description": short,
                    "description": (
                        f"{short} The {name} from {brand} is crafted for serious "
                        "cricketers who demand premium performance, durability and "
                        "comfort on every delivery."
                    ),
                    "price": price,
                    "discount_price": discount,
                    "rating": rating,
                    "stock": stock,
                    "is_featured": featured,
                    "image_url": image,
                },
            )
            if was_created:
                created += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete: {len(cat_map)} categories, {created} new products."
            )
        )
