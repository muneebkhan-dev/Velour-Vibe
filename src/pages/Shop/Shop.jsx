import React, { useState, useEffect, useRef, useMemo } from "react"
import { IoIosArrowDown, IoIosArrowForward } from "react-icons/io"
import ProductCard from "../../Components/ProductCard"
import Breadcrumb from "../../Components/Breadcrumb"
import { useProducts } from "../../context/ProductContext"

const INITIAL_FILTERS = {
  categories: [],
  brands: [],
  minPrice: 0,
  maxPrice: 16000,
  warranty: "",
}

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "popular", label: "Most Popular" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "price-asc", label: "Price: Low to High" },
]

const Shop = () => {
  const { products, loading, error } = useProducts()
  const [draftFilters, setDraftFilters] = useState(INITIAL_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS)
  const [isSortOpen, setIsSortOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedSortLabel, setSelectedSortLabel] = useState("featured")
  const selectAllRef = useRef(null)
  const sortRef = useRef(null)

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setIsSortOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsSortOpen(false)
      }
    }

    document.addEventListener("mousedown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  const categories = useMemo(
    () => [
      ...new Set(products.map((product) => product.category).filter(Boolean)),
    ],
    [products],
  )

  const brands = useMemo(
    () => [
      ...new Set(products.map((product) => product.brand).filter(Boolean)),
    ],
    [products],
  )

  const allSelected =
    categories.length > 0 &&
    draftFilters.categories.length === categories.length
  const someSelected =
    draftFilters.categories.length > 0 &&
    draftFilters.categories.length < categories.length

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected
    }
  }, [someSelected])

  const handleCategory = (category) => {
    setDraftFilters((prev) => {
      const exists = prev.categories.includes(category)
      return {
        ...prev,
        categories: exists
          ? prev.categories.filter((item) => item !== category)
          : [...prev.categories, category],
      }
    })
  }

  const handleBrands = (brand) => {
    setDraftFilters((prev) => {
      const exists = prev.brands.includes(brand)
      return {
        ...prev,
        brands: exists
          ? prev.brands.filter((item) => item !== brand)
          : [...prev.brands, brand],
      }
    })
  }

  const parseWarrantyMonths = (text) => {
    if (!text) return null
    const normalized = String(text).toLowerCase().trim()

    if (
      normalized.includes("no warranty") ||
      normalized === "none" ||
      normalized === "0"
    ) {
      return 0
    }

    const match = normalized.match(/(\d+)\s*(year|yr|yrs|month|mo|mos)/)
    if (!match) return null

    const value = Number(match[1])
    const unit = match[2]

    return unit.startsWith("y") || unit.startsWith("yr") ? value * 12 : value
  }
  const handleSelectAll = (e) => {
    setDraftFilters((prev) => ({
      ...prev,
      categories: e.target.checked ? [...categories] : [],
    }))
  }

  const handleApplyFilter = () => {
    setAppliedFilters({
      ...draftFilters,
      categories: [...draftFilters.categories],
      brands: [...draftFilters.brands],
      minPrice: draftFilters.minPrice,
      maxPrice: draftFilters.maxPrice,
      warranty: draftFilters.warranty,
    })
    setCurrentPage(1)
  }

  const handleClearFilters = () => {
    setDraftFilters({
      ...INITIAL_FILTERS,
      categories: [],
      brands: [],
      minPrice: 0,
      maxPrice: 16000,
      warranty: "",
    })
    setAppliedFilters({
      ...INITIAL_FILTERS,
      categories: [],
      brands: [],
      minPrice: 0,
      maxPrice: 16000,
    })
    setCurrentPage(1)
  }

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (
        appliedFilters.categories.length > 0 &&
        !appliedFilters.categories.includes(product.category)
      ) {
        return false
      }

      if (
        appliedFilters.brands.length > 0 &&
        !appliedFilters.brands.includes(product.brand)
      ) {
        return false
      }

      if (
        appliedFilters.minPrice > 0 &&
        appliedFilters.minPrice > product.price
      ) {
        return false
      }

      if (
        appliedFilters.maxPrice < 2000 &&
        appliedFilters.maxPrice < product.price
      ) {
        return false
      }

      if (appliedFilters.warranty) {
        const months = parseWarrantyMonths(
          product.warrantyInformation ?? product.warranty,
        )

        if (appliedFilters.warranty === "none") {
          if (months !== 0) return false
        } else {
          const thresholdMap = {
            "1m": 1,
            "6m": 6,
            "1y": 12,
            "2y": 24,
          }
          const minMonths = thresholdMap[appliedFilters.warranty]
          if (months === null || months < minMonths) return false
        }
      }

      return true
    })
  }, [products, appliedFilters])

  const sortedProducts = useMemo(() => {
    const copy = [...filteredProducts]

    switch (selectedSortLabel) {
      case "popular":
        return copy.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
      case "price-desc":
        return copy.sort((a, b) => Number(b.price) - Number(a.price))
      case "price-asc":
        return copy.sort((a, b) => Number(a.price) - Number(b.price))
      case "featured":
      default:
        return copy
    }
  }, [filteredProducts, selectedSortLabel])
  const activeOption = SORT_OPTIONS.find(
    (opt) => opt.value === selectedSortLabel,
  )

  const itemsPerPage = 9

  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage)

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return sortedProducts.slice(startIndex, startIndex + itemsPerPage)
  }, [sortedProducts, currentPage])

  const headingText =
    appliedFilters.categories.length === 1
      ? appliedFilters.categories[0].replaceAll("-", " ").toUpperCase()
      : appliedFilters.brands.length === 1
        ? appliedFilters.brands[0].replaceAll("-", " ").toUpperCase()
        : "Casual"

  return (
    <>
      <Breadcrumb />
      <section className='relative pb-8 md:pb-10 md:pt-0'>
        <div className='max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-8 lg:px-10'>
          <div className='flex flex-col lg:flex-row gap-6 lg:gap-8'>
            <div className='w-full lg:w-1/4 xl:w-[23%] border border-gray-200 rounded-2xl p-5 h-fit'>
              <div className='flex items-center justify-between pb-5 border-b border-gray-200'>
                <h3 className='font-dm font-bold text-lg'>Filters</h3>
                <button
                  type='button'
                  onClick={handleClearFilters}
                  className='text-xs font-dm text-gray-500 hover:text-black underline cursor-pointer'
                >
                  Clear
                </button>
              </div>

              <div className='py-4 border-b border-gray-200 flex flex-col gap-3'>
                {categories.length > 0 && (
                  <label className='flex items-center gap-3 cursor-pointer py-1 px-1 rounded-md bg-gray-50 select-none'>
                    <input
                      ref={selectAllRef}
                      type='checkbox'
                      checked={allSelected}
                      onChange={handleSelectAll}
                      className='h-4 w-4 rounded border-gray-300 text-gray-900 accent-gray-900 focus:ring-gray-900 cursor-pointer'
                    />
                    <span className='font-dm text-sm font-medium text-gray-900'>
                      Select All
                    </span>
                  </label>
                )}

                <div className='flex flex-col'>
                  {categories.map((category) => {
                    const inputId = `filter-category-${category}`
                    const isChecked = draftFilters.categories.includes(category)

                    return (
                      <label
                        key={category}
                        htmlFor={inputId}
                        className='flex items-center justify-between gap-3 cursor-pointer py-1 px-1 rounded-md hover:bg-gray-50 transition-colors select-none'
                      >
                        <span className='flex items-center gap-3'>
                          <input
                            id={inputId}
                            type='checkbox'
                            name='categories'
                            value={category}
                            checked={isChecked}
                            onChange={() => handleCategory(category)}
                            className='h-4 w-4 rounded border-gray-300 text-gray-900 accent-gray-900 focus:ring-gray-900 cursor-pointer'
                          />
                          <span className='font-dm text-sm text-gray-700 tracking-wide'>
                            {category.replaceAll("-", " ").toUpperCase()}
                          </span>
                        </span>

                        <IoIosArrowForward className='text-gray-400 size-4 shrink-0' />
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className='flex flex-col pt-5 pb-5 border-b border-gray-200'>
                <h4 className='font-dm font-semibold pb-3'>Brands</h4>
                {brands.map((brand) => {
                  const inputId = `filter-brand-${brand}`
                  const isChecked = draftFilters.brands.includes(brand)

                  return (
                    <label
                      key={brand}
                      htmlFor={inputId}
                      className='flex items-center justify-between gap-3 cursor-pointer py-1 px-1 rounded-md hover:bg-gray-50 transition-colors select-none'
                    >
                      <span className='flex items-center gap-3'>
                        <input
                          id={inputId}
                          type='checkbox'
                          name='brands'
                          value={brand}
                          checked={isChecked}
                          onChange={() => handleBrands(brand)}
                          className='h-4 w-4 rounded border-gray-300 text-gray-900 accent-gray-900 focus:ring-gray-900 cursor-pointer'
                        />
                        <span className='font-dm text-sm text-gray-700 tracking-wide'>
                          {brand.replaceAll("-", " ").toUpperCase()}
                        </span>
                      </span>

                      <IoIosArrowForward className='text-gray-400 size-4 shrink-0' />
                    </label>
                  )
                })}
              </div>

              <div className='py-5 border-b border-gray-200'>
                <div className='flex items-center justify-between mb-4'>
                  <h4 className='font-dm font-semibold'>Price</h4>
                  <IoIosArrowDown className='size-4 text-gray-500' />
                </div>

                <div className='grid grid-cols-2 gap-2.5'>
                  <div className='flex flex-col gap-1.5'>
                    <label
                      htmlFor='price-min'
                      className='font-dm text-[11px] font-medium text-gray-500 uppercase tracking-wider'
                    >
                      Min
                    </label>
                    <div className='relative flex items-center'>
                      <span className='pointer-events-none absolute left-3 font-dm text-xs text-gray-400'>
                        $
                      </span>
                      <input
                        id='price-min'
                        type='number'
                        min='0'
                        inputMode='numeric'
                        value={draftFilters.minPrice}
                        placeholder='0'
                        onChange={(e) => {
                          const val = e.target.value
                          setDraftFilters((prev) => ({
                            ...prev,
                            minPrice: val === "" ? "" : Number(val),
                          }))
                        }}
                        className='w-full min-w-0 bg-gray-50 border border-gray-200 rounded-xl pl-6 pr-2.5 py-2 font-dm text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-gray-900 focus:outline-none transition-colors'
                      />
                    </div>
                  </div>

                  <div className='flex flex-col gap-1.5'>
                    <label
                      htmlFor='price-max'
                      className='font-dm text-[11px] font-medium text-gray-500 uppercase tracking-wider'
                    >
                      Max
                    </label>
                    <div className='relative flex items-center'>
                      <span className='pointer-events-none absolute left-3 font-dm text-xs text-gray-400'>
                        $
                      </span>
                      <input
                        id='price-max'
                        type='number'
                        min='0'
                        inputMode='numeric'
                        placeholder='16000'
                        value={draftFilters.maxPrice}
                        onChange={(e) => {
                          const val = e.target.value
                          setDraftFilters((prev) => ({
                            ...prev,
                            maxPrice: val === "" ? "" : Number(val),
                          }))
                        }}
                        className='w-full min-w-0 bg-gray-50 border border-gray-200 rounded-xl pl-6 pr-2.5 py-2 font-dm text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-gray-900 focus:outline-none transition-colors'
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className='py-5'>
                <div className='flex items-center justify-between mb-3.5'>
                  <h4 className='font-dm font-semibold'>Warranty</h4>
                  <IoIosArrowDown className='size-4 text-gray-500' />
                </div>

                <div
                  role='radiogroup'
                  aria-label='Warranty duration'
                  className='flex flex-wrap gap-2'
                >
                  {[
                    { value: "", label: "Any" },
                    { value: "none", label: "No Warranty" },
                    { value: "1m", label: "1 Month+" },
                    { value: "6m", label: "6 Months+" },
                    { value: "1y", label: "1 Year+" },
                    { value: "2y", label: "2 Years+" },
                  ].map((option) => {
                    const inputId = `warranty-${option.value || "any"}`

                    return (
                      <label
                        key={inputId}
                        htmlFor={inputId}
                        className='relative cursor-pointer select-none'
                      >
                        <input
                          id={inputId}
                          type='radio'
                          name='warranty'
                          value={option.value}
                          checked={draftFilters.warranty === option.value}
                          onChange={(e) =>
                            setDraftFilters((prev) => ({
                              ...prev,
                              warranty: e.target.value,
                            }))
                          }
                          className='peer sr-only'
                        />
                        <span className='inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 font-dm text-xs font-medium text-gray-700 transition-colors hover:border-gray-400 hover:bg-gray-100 peer-checked:border-gray-900 peer-checked:bg-gray-900 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-gray-900 peer-focus-visible:ring-offset-1'>
                          {option.label}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <button
                type='button'
                onClick={handleApplyFilter}
                className='w-full bg-black text-white font-dm text-sm py-3 rounded-full hover:bg-gray-800 transition-colors cursor-pointer'
              >
                Apply Filter
              </button>
            </div>

            <div className='w-full lg:w-3/4 xl:w-[77%]'>
              <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5'>
                <div className='flex items-center gap-3 flex-wrap'>
                  <h1 className='font-dm font-bold text-2xl md:text-3xl'>
                    {headingText}
                  </h1>
                  <span className='font-dm text-xs md:text-sm text-gray-400'>
                    Showing {filteredProducts.length} of {products.length}{" "}
                    Products
                  </span>
                </div>

                <div
                  ref={sortRef}
                  className='relative flex items-center gap-2 shrink-0'
                >
                  <span className='font-dm text-sm text-gray-400 whitespace-nowrap'>
                    Sort by:
                  </span>

                  <button
                    type='button'
                    aria-haspopup='listbox'
                    aria-expanded={isSortOpen}
                    onClick={() => setIsSortOpen((prev) => !prev)}
                    className='flex items-center justify-between gap-2.5 rounded-full border border-gray-200 bg-white px-3.5 py-2 font-dm text-sm font-medium text-gray-900 shadow-2xs transition-colors hover:border-gray-300 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-1 cursor-pointer whitespace-nowrap'
                  >
                    <span>{activeOption?.label ?? "Featured"}</span>
                    <IoIosArrowDown
                      className={`size-4 text-gray-500 transition-transform duration-200 ${
                        isSortOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isSortOpen && (
                    <div
                      role='listbox'
                      aria-label='Sort products by'
                      className='absolute right-0 top-full z-30 mt-2 w-48 sm:w-52 rounded-2xl border border-gray-200 bg-white p-1.5 shadow-lg'
                    >
                      {SORT_OPTIONS.map((option) => {
                        const isSelected = selectedSortLabel === option.value

                        return (
                          <button
                            key={option.value}
                            type='button'
                            role='option'
                            aria-selected={isSelected}
                            onClick={() => {
                              setSelectedSortLabel(option.value)
                              setIsSortOpen(false)
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left font-dm text-sm transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-gray-900 font-medium text-white"
                                : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                            }`}
                          >
                            <span>{option.label}</span>
                            {isSelected && (
                              <span className='h-1.5 w-1.5 rounded-full bg-white' />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>

              {loading && (
                <div className='text-center py-10 font-dm text-gray-500'>
                  Products Loading...
                </div>
              )}

              {error && (
                <div className='text-center py-10 font-dm text-red-500'>
                  Failed to load products.
                </div>
              )}

              {!loading && !error && sortedProducts.length === 0 ? (
                <div className='text-center py-12 border border-dashed border-gray-200 rounded-2xl font-dm text-gray-500'>
                  Products Not Found.
                </div>
              ) : (
                <div className='grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-3 gap-x-4 gap-y-8'>
                  {sortedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}

              <div
                aria-label='Pagination'
                className='mt-10 flex items-center justify-between gap-3 border-t border-gray-200 pt-6'
              >
                <button
                  type='button'
                  className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3.5 py-2 font-dm text-sm font-medium text-gray-700 shadow-2xs transition-colors hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-1 cursor-pointer'
                >
                  <span aria-hidden='true'>←</span>
                  <span className='hidden sm:inline'>Previous</span>
                </button>

                <div className='flex items-center gap-1 sm:gap-1.5'>
                  <button
                    type='button'
                    aria-current='page'
                    className='flex h-9 w-9 items-center justify-center rounded-xl bg-gray-900 font-dm text-sm font-medium text-white shadow-2xs transition-colors cursor-pointer'
                  >
                    1
                  </button>
                  <button
                    type='button'
                    className='flex h-9 w-9 items-center justify-center rounded-xl font-dm text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 cursor-pointer'
                  >
                    2
                  </button>
                  <button
                    type='button'
                    className='flex h-9 w-9 items-center justify-center rounded-xl font-dm text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 cursor-pointer'
                  >
                    3
                  </button>

                  <span className='flex h-9 w-7 select-none items-center justify-center font-dm text-sm text-gray-400'>
                    …
                  </span>

                  <button
                    type='button'
                    className='flex h-9 w-9 items-center justify-center rounded-xl font-dm text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 cursor-pointer'
                  >
                    10
                  </button>
                </div>

                <button
                  type='button'
                  className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3.5 py-2 font-dm text-sm font-medium text-gray-700 shadow-2xs transition-colors hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-1 cursor-pointer'
                >
                  <span className='hidden sm:inline'>Next</span>
                  <span aria-hidden='true'>→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default Shop
