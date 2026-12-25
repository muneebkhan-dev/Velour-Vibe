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

const Shop = () => {
  const { products, loading, error } = useProducts()
  const [draftFilters, setDraftFilters] = useState(INITIAL_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS)
  const selectAllRef = useRef(null)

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
    })
  }

  const handleClearFilters = () => {
    setDraftFilters({
      ...INITIAL_FILTERS,
      categories: [],
      brands: [],
      minPrice: 0,
      maxPrice: 16000,
    })
    setAppliedFilters({
      ...INITIAL_FILTERS,
      categories: [],
      brands: [],
      minPrice: 0,
      maxPrice: 16000,
    })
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

      return true
    })
  }, [products, appliedFilters])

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
                            minPrice: val === "" ? "" : Number(val)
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
                            maxPrice: val === "" ? "" : Number(val)
                          }))
                        }}
                        className='w-full min-w-0 bg-gray-50 border border-gray-200 rounded-xl pl-6 pr-2.5 py-2 font-dm text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-gray-900 focus:outline-none transition-colors'
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className='py-5 border-b border-gray-200'>
                <div className='flex items-center justify-between mb-4'>
                  <h4 className='font-dm font-semibold'>Colors</h4>
                  <IoIosArrowDown className='size-4' />
                </div>
                <div className='grid grid-cols-7 gap-3'>
                  {[
                    "#00C12B",
                    "#F50606",
                    "#F5DD06",
                    "#F57906",
                    "#06CAF5",
                    "#063AF5",
                    "#7D06F5",
                    "#F506A4",
                    "#FFFFFF",
                    "#000000",
                  ].map((color, index) => (
                    <button
                      key={index}
                      type='button'
                      style={{ backgroundColor: color }}
                      className='w-5 h-5 rounded-full border border-gray-200'
                    />
                  ))}
                </div>
              </div>

              <div className='py-5 border-b border-gray-200'>
                <div className='flex items-center justify-between mb-4'>
                  <h4 className='font-dm font-semibold'>Size</h4>
                  <IoIosArrowDown className='size-4' />
                </div>
                <div className='flex flex-wrap gap-2'>
                  {[
                    "XX-Small",
                    "X-Small",
                    "Small",
                    "Medium",
                    "Large",
                    "X-Large",
                    "XX-Large",
                  ].map((size) => (
                    <button
                      key={size}
                      type='button'
                      className='font-dm text-xs text-gray-500 bg-gray-100 px-3 py-2 rounded-full'
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className='py-5'>
                <div className='flex items-center justify-between mb-4'>
                  <h4 className='font-dm font-semibold'>Dress Style</h4>
                  <IoIosArrowDown className='size-4' />
                </div>
                <div className='flex flex-col gap-4'>
                  {["Casual", "Formal", "Party", "Gym"].map((style) => (
                    <div
                      key={style}
                      className='flex items-center justify-between'
                    >
                      <span className='font-dm text-sm text-gray-500'>
                        {style}
                      </span>
                      <IoIosArrowForward className='size-4 text-gray-400' />
                    </div>
                  ))}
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

                <div className='flex items-center gap-2'>
                  <span className='font-dm text-sm text-gray-400'>
                    Sort by:
                  </span>
                  <button
                    type='button'
                    className='flex items-center gap-2 font-dm text-sm'
                  >
                    Most Popular
                    <IoIosArrowDown className='size-4' />
                  </button>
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

              {!loading && !error && filteredProducts.length === 0 ? (
                <div className='text-center py-12 border border-dashed border-gray-200 rounded-2xl font-dm text-gray-500'>
                  Products Not Found.
                </div>
              ) : (
                <div className='grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-3 gap-x-4 gap-y-8'>
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}

              <div className='flex items-center justify-between border-t border-gray-200 mt-10 pt-5'>
                <button
                  type='button'
                  className='flex items-center gap-2 border border-gray-200 rounded-full py-2 px-4 font-dm text-sm'
                >
                  ←<span className='hidden sm:block'>Previous</span>
                </button>
                <div className='flex items-center gap-2'>
                  <button
                    type='button'
                    className='w-8 h-8 rounded-lg bg-gray-100 font-dm text-sm'
                  >
                    1
                  </button>
                  <button
                    type='button'
                    className='w-8 h-8 font-dm text-sm text-gray-500'
                  >
                    2
                  </button>
                  <button
                    type='button'
                    className='w-8 h-8 font-dm text-sm text-gray-500'
                  >
                    3
                  </button>
                  <span className='text-gray-400'>...</span>
                  <button
                    type='button'
                    className='w-8 h-8 font-dm text-sm text-gray-500'
                  >
                    10
                  </button>
                </div>
                <button
                  type='button'
                  className='flex items-center gap-2 border border-gray-200 rounded-full py-2 px-4 font-dm text-sm'
                >
                  <span className='hidden sm:block'>Next</span>→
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
