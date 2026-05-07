import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid object id");
const optionalString = z.string().trim().min(1).optional();
const booleanFromInput = z.preprocess((value) => {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    if (value === "true") {
      return true;
    }

    if (value === "false") {
      return false;
    }
  }

  return value;
}, z.boolean());

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.email().trim().toLowerCase(),
    password: z.string().min(8).max(64),
    phone: optionalString
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.email().trim().toLowerCase(),
    password: z.string().min(8).max(64)
  })
});

export const categoryCreateSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    slug: optionalString,
    description: optionalString,
    image: optionalString
  })
});

export const categoryUpdateSchema = z.object({
  params: z.object({
    id: objectId
  }),
  body: z.object({
    name: z.string().trim().min(2).max(80).optional(),
    slug: optionalString,
    description: optionalString,
    image: optionalString
  })
});

export const productCreateSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120),
    slug: optionalString,
    description: z.string().trim().min(10),
    price: z.coerce.number().nonnegative(),
    images: z.array(z.string().trim().min(1)).min(1),
    stock: z.coerce.number().int().nonnegative().default(0),
    category: objectId,
    material: optionalString,
    gemstone: optionalString,
    featured: booleanFromInput.default(false),
    status: z.enum(["active", "draft"]).default("active")
  })
});

export const productUpdateSchema = z.object({
  params: z.object({
    id: objectId
  }),
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    slug: optionalString,
    description: z.string().trim().min(10).optional(),
    price: z.coerce.number().nonnegative().optional(),
    images: z.array(z.string().trim().min(1)).min(1).optional(),
    stock: z.coerce.number().int().nonnegative().optional(),
    category: objectId.optional(),
    material: optionalString,
    gemstone: optionalString,
    featured: booleanFromInput.optional(),
    status: z.enum(["active", "draft"]).optional()
  })
});

export const productListSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(12),
    category: optionalString,
    featured: z.enum(["true", "false"]).optional(),
    search: optionalString,
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
    sort: z.enum(["newest", "price_asc", "price_desc", "name_asc", "name_desc"]).default("newest")
  })
});

export const slugParamSchema = z.object({
  params: z.object({
    slug: z.string().trim().min(1)
  })
});

export const newsletterSchema = z.object({
  body: z.object({
    email: z.email().trim().toLowerCase()
  })
});

export const contactSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.email().trim().toLowerCase(),
    phone: optionalString,
    message: z.string().trim().min(10).max(2000)
  })
});

export const appointmentSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.email().trim().toLowerCase(),
    phone: z.string().trim().min(7).max(30),
    preferredDate: z.coerce.date(),
    note: optionalString
  })
});

export const appointmentStatusSchema = z.object({
  params: z.object({
    id: objectId
  }),
  body: z.object({
    status: z.enum(["pending", "confirmed", "completed", "cancelled"])
  })
});

export const cartItemCreateSchema = z.object({
  body: z.object({
    productId: objectId,
    quantity: z.coerce.number().int().positive().max(20).default(1)
  })
});

export const cartItemUpdateSchema = z.object({
  params: z.object({
    productId: objectId
  }),
  body: z.object({
    quantity: z.coerce.number().int().positive().max(20)
  })
});

export const orderCreateSchema = z.object({
  body: z.object({
    shippingAddress: z.object({
      fullName: z.string().trim().min(2).max(80),
      line1: z.string().trim().min(3).max(150),
      line2: optionalString,
      city: z.string().trim().min(2).max(80),
      state: optionalString,
      postalCode: z.string().trim().min(2).max(20),
      country: z.string().trim().min(2).max(80),
      phone: z.string().trim().min(7).max(30)
    }),
    paymentMethod: z.enum(["cod", "bank_transfer", "card"]).default("cod"),
    notes: optionalString
  })
});

export const orderStatusSchema = z.object({
  params: z.object({
    id: objectId
  }),
  body: z.object({
    status: z.enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]),
    paymentStatus: z.enum(["pending", "paid", "failed"]).optional()
  })
});

export const wishlistItemSchema = z.object({
  body: z.object({
    productId: objectId
  })
});

export const reviewCreateSchema = z.object({
  params: z.object({
    productId: objectId
  }),
  body: z.object({
    rating: z.coerce.number().int().min(1).max(5),
    title: z.string().trim().min(3).max(100),
    comment: z.string().trim().min(10).max(1000)
  })
});

export const reviewUpdateSchema = z.object({
  params: z.object({
    id: objectId
  }),
  body: z.object({
    rating: z.coerce.number().int().min(1).max(5).optional(),
    title: z.string().trim().min(3).max(100).optional(),
    comment: z.string().trim().min(10).max(1000).optional()
  })
});
