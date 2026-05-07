import { connectToDatabase } from "../config/db";
import { Category } from "../models/Category";
import { Product } from "../models/Product";

const categories = [
  {
    name: "Rings",
    slug: "rings",
    description: "Statement solitaires, wedding bands, and sculptural signature rings.",
    image: "/RingsCtag.jpg"
  },
  {
    name: "Necklaces",
    slug: "necklaces",
    description: "Chains and pendants designed to bring soft shine into everyday wear.",
    image: "/NecklaceCtag.jpg"
  },
  {
    name: "Earrings",
    slug: "earrings",
    description: "Studs, drops, and gemstone earrings with a refined silhouette.",
    image: "/EarringsCtag.webp"
  },
  {
    name: "Bracelets",
    slug: "bracelets",
    description: "Bangles and cuffs made for elegant layering.",
    image: "/BraceletsCtag.webp"
  }
];

const products = [
  {
    name: "The Solitaire",
    slug: "the-solitaire",
    description: "A refined solitaire ring crafted in warm gold with a center stone designed to catch the light from every angle.",
    price: 185000,
    images: ["/RingsCtag.jpg"],
    stock: 8,
    categorySlug: "rings",
    material: "18K Gold",
    gemstone: "Diamond",
    featured: true
  },
  {
    name: "Eternal Band",
    slug: "eternal-band",
    description: "A minimalist eternity-inspired band for daily wear, stacking, and gifting.",
    price: 92000,
    images: ["/RingsCtag.jpg"],
    stock: 14,
    categorySlug: "rings",
    material: "18K Gold",
    gemstone: "Diamond",
    featured: false
  },
  {
    name: "Liquid Gold",
    slug: "liquid-gold",
    description: "A flowing necklace silhouette that brings movement and brightness to formal looks.",
    price: 148000,
    images: ["/NecklaceCtag.jpg"],
    stock: 10,
    categorySlug: "necklaces",
    material: "22K Gold",
    gemstone: "Sapphire",
    featured: true
  },
  {
    name: "Sculpted Studs",
    slug: "sculpted-studs",
    description: "Structured gemstone studs with a balanced profile suited for both occasions and everyday styling.",
    price: 76000,
    images: ["/EarringsCtag.webp"],
    stock: 18,
    categorySlug: "earrings",
    material: "18K Gold",
    gemstone: "Ruby",
    featured: true
  },
  {
    name: "Modern Cuff",
    slug: "modern-cuff",
    description: "A clean-lined cuff bracelet with subtle texture and a premium polished finish.",
    price: 113000,
    images: ["/BraceletsCtag.webp"],
    stock: 9,
    categorySlug: "bracelets",
    material: "18K Gold",
    gemstone: "",
    featured: false
  }
];

const runSeed = async () => {
  await connectToDatabase();

  for (const category of categories) {
    await Category.findOneAndUpdate({ slug: category.slug }, category, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true
    });
  }

  const categoryMap = new Map((await Category.find()).map((category) => [category.slug, String(category._id)]));

  for (const product of products) {
    const categoryId = categoryMap.get(product.categorySlug);

    if (!categoryId) {
      continue;
    }

    await Product.findOneAndUpdate(
      { slug: product.slug },
      {
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        images: product.images,
        stock: product.stock,
        category: categoryId,
        material: product.material,
        gemstone: product.gemstone,
        featured: product.featured,
        status: "active"
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    );
  }

  console.log("Seed completed successfully");
  process.exit(0);
};

void runSeed().catch((error) => {
  console.error("Seed failed", error);
  process.exit(1);
});
