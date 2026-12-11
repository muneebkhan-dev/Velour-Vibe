import React from "react"
import { Link, useLocation } from "react-router-dom"
import { IoIosArrowForward } from "react-icons/io"

const SECTION_LABELS = {
  shop: "Shop",
  onsale: "On Sale",
  newarrivals: "New Arrivals",
  brands: "Brands",
  cart: "Shopping Cart",
}

const formatGender = (raw = "") => {
  const val = String(raw).trim().toLowerCase()
  if (!val) return null
  if (
    val.includes("female") ||
    val.includes("women") ||
    val.includes("woman") ||
    val.includes("ladies")
  ) {
    return { label: "Female", slug: "female" }
  }
  if (val.includes("men") || val.includes("man") || val.includes("male")) {
    return { label: "Men", slug: "men" }
  }
  return null
}

const formatTitle = (slug = "") =>
  decodeURIComponent(slug)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())

const Breadcrumb = ({ category = "", gender = "", currentPage = "" }) => {
  const { pathname } = useLocation()
  const segments = pathname.split("/").filter(Boolean)

  if (segments.length === 0) return null

  const first = segments[0].toLowerCase()
  const sectionLabel = SECTION_LABELS[first] || formatTitle(first)
  const sectionPath = `/${first}`

  if (first === "cart") {
    return (
      <section className='relative py-5 md:py-10'>
        <div className='max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-8 lg:px-10'>
          <ul className='flex items-center gap-2 sm:gap-3 md:gap-4 flex-wrap'>
            <li className='font-dm text-gray-400 text-sm sm:text-base'>
              <Link to='/' className='hover:text-gray-700 transition-colors'>
                Home
              </Link>
            </li>
            <IoIosArrowForward className='text-gray-500 shrink-0' />
            <li className='font-dm text-gray-400 text-sm sm:text-base'>
              <Link
                to='/shop'
                className='hover:text-gray-700 transition-colors'
              >
                Shop
              </Link>
            </li>
            <IoIosArrowForward className='text-gray-500 shrink-0' />
            <li
              aria-current='page'
              className='font-dm text-sm sm:text-base font-medium text-gray-900'
            >
              Shopping Cart
            </li>
          </ul>
        </div>
      </section>
    )
  }

  const secondGender = formatGender(segments[1])
  const propGender = formatGender(gender) || formatGender(category)
  const activeGender = secondGender || propGender

  let activeLabel = currentPage
  if (!activeLabel) {
    if (segments.length === 1) {
      activeLabel = sectionLabel
    } else if (segments.length === 2 && secondGender) {
      activeLabel = secondGender.label
    } else if (segments.length >= 4) {
      activeLabel = formatTitle(segments[2])
    } else if (segments.length === 3) {
      activeLabel = formatTitle(segments[1])
    } else {
      activeLabel = formatTitle(segments[segments.length - 1])
    }
  }

  const isCollectionRoot = segments.length === 1
  const isGenderRoot = segments.length === 2 && Boolean(secondGender)

  return (
    <section className='relative py-5 md:py-10'>
      <div className='max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-8 lg:px-10'>
        <ul className='flex items-center gap-2 sm:gap-3 md:gap-4 flex-wrap'>
          <li className='font-dm text-gray-400 text-sm sm:text-base'>
            <Link to='/' className='hover:text-gray-700 transition-colors'>
              Home
            </Link>
          </li>

          <IoIosArrowForward className='text-gray-500 shrink-0' />

          {isCollectionRoot ? (
            <li
              aria-current='page'
              className='font-dm text-sm sm:text-base font-medium text-gray-900'
            >
              {sectionLabel}
            </li>
          ) : (
            <li className='font-dm text-gray-400 text-sm sm:text-base'>
              <Link
                to={sectionPath}
                className='hover:text-gray-700 transition-colors'
              >
                {sectionLabel}
              </Link>
            </li>
          )}

          {activeGender && !isCollectionRoot && (
            <>
              <IoIosArrowForward className='text-gray-500 shrink-0' />
              {isGenderRoot ? (
                <li
                  aria-current='page'
                  className='font-dm text-sm sm:text-base font-medium text-gray-900'
                >
                  {activeGender.label}
                </li>
              ) : (
                <li className='font-dm text-gray-400 text-sm sm:text-base'>
                  <Link
                    to={`${sectionPath}/${activeGender.slug}`}
                    className='hover:text-gray-700 transition-colors'
                  >
                    {activeGender.label}
                  </Link>
                </li>
              )}
            </>
          )}

          {!isCollectionRoot && !isGenderRoot && (
            <>
              <IoIosArrowForward className='text-gray-500 shrink-0' />
              <li
                aria-current='page'
                className='font-dm text-sm sm:text-base font-medium text-gray-900'
              >
                {activeLabel}
              </li>
            </>
          )}
        </ul>
      </div>
    </section>
  )
}

export default Breadcrumb
