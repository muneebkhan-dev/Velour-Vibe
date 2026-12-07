import React from "react"
import Rating from "./Rating"
import { Link, useLocation } from "react-router-dom"

const slugify = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")

const ProductCard = ({ product }) => {
  const location = useLocation()

  const imageSrc =
    product.images?.[1] || product.images?.[0] || product.thumbnail || ""

  // Jis page se click hua (agar Home '/' hai toh '/shop' base lein)
  const basePath =
    location.pathname === "/" ? "/shop" : location.pathname.replace(/\/$/, "")

  // Category / gender slug (e.g. men, female)
  const rawCategory = product.gender || product.category || ""
  const categorySlug = slugify(rawCategory)

  // Agar basePath me pehle se category nahi hai toh URL me category bhi jor dein
  const hasCategoryInPath =
    categorySlug && basePath.toLowerCase().includes(`/${categorySlug}`)

  const categorySegment =
    categorySlug && !hasCategoryInPath ? `/${categorySlug}` : ""

  const productSlug = slugify(product.title || product.name || `item-${product.id}`)

  // Example URL: /shop/men/classic-t-shirt/12  ya  /onsale/female/summer-dress/5
  const productUrl = `${basePath}${categorySegment}/${productSlug}/${product.id}`

  return (
    <Link
      to={productUrl}
      state={{
        product,
        category: product.category || product.gender,
        fromPath: location.pathname,
      }}
      className="block"
    >
      <div className="flex flex-col md:gap-2">
        <span className="aspect-4/3 pb-2 md:pb-0">
          <img
            className="h-full w-full object-cover"
            src={imageSrc}
            alt={product.title}
          />
        </span>
        <h3 className="font-dm text-base lg:text-xl font-semibold">
          {product.title}
        </h3>
        <div>
          <Rating rating={product.rating} />
        </div>
        <div className="flex gap-3">
          <span className="font-dm text-xl lg:text-2xl font-semibold">
            ${product.price}
          </span>
          {product.discountPercentage > 0 && (
            <div className="flex gap-2">
              <span className="text-xs bg-[#FF3333]/10 text-[#FF3333] rounded-3xl md:rounded-2xl flex items-center px-2 md:p-2">
                -{product.discountPercentage}%
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}

export default ProductCard