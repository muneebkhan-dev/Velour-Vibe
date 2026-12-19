import React, { useState, useEffect, useRef, useMemo } from "react"
import { IoIosArrowDown, IoIosArrowForward } from "react-icons/io"
import ProductCard from "../../Components/ProductCard"
import Breadcrumb from "../../Components/Breadcrumb"
import { useProducts } from "../../context/ProductContext"

const Shop = () => {
  const { products, loading, error } = useProducts()
  const [draftCategories, setDraftCategories] = useState([])
  const [appliedCategories, setAppliedCategories] = useState([])
  const selectAllRef = useRef(null)

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category).filter(Boolean))],
    [products]
  )

  const allSelected =
    categories.length > 0 && draftCategories.length === categories.length
  const someSelected =
    draftCategories.length > 0 && draftCategories.length < categories.length

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected
    }
  }, [someSelected])

  const handleCategory = (category) => {
    setDraftCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category]
    )
  }

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setDraftCategories([...categories])
    } else {
      setDraftCategories([])
    }
  }

  const handleApplyFilter = () => {
    setAppliedCategories([...draftCategories])
  }

  const handleClearCategories = () => {
    setDraftCategories([])
    setAppliedCategories([])
  }

  const filteredProducts = useMemo(() => {
    if (appliedCategories.length === 0) return products
    return products.filter((product) =>
      appliedCategories.includes(product.category)
    )
  }, [products, appliedCategories])

  return (
    <>
      <Breadcrumb />
      <section className="relative pb-8 md:pb-10 md:pt-0">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-8 lg:px-10">
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
            <div className="w-full lg:w-1/4 xl:w-[23%] border border-gray-200 rounded-2xl p-5 h-fit">
              <div className="flex items-center justify-between pb-5 border-b border-gray-200">
                <h3 className="font-dm font-bold text-lg">Filters</h3>
                <button
                  type="button"
                  onClick={handleClearCategories}
                  className="text-xs font-dm text-gray-500 hover:text-black underline cursor-pointer"
                >
                  Clear
                </button>
              </div>

              <div className="py-4 border-b border-gray-200 flex flex-col gap-3">
                {categories.length > 0 && (
                  <label className="flex items-center gap-3 cursor-pointer py-1 px-1 rounded-md bg-gray-50 select-none">
                    <input
                      ref={selectAllRef}
                      type="checkbox"
                      checked={allSelected}
                      onChange={handleSelectAll}
                      className="h-4 w-4 rounded border-gray-300 text-gray-900 accent-gray-900 focus:ring-gray-900 cursor-pointer"
                    />
                    <span className="font-dm text-sm font-medium text-gray-900">
                      Select All
                    </span>
                  </label>
                )}

                <div className="flex flex-col gap-3">
                  {categories.map((category) => {
                    const inputId = `filter-category-${category}`
                    const isChecked = draftCategories.includes(category)

                    return (
                      <label
                        key={category}
                        htmlFor={inputId}
                        className="flex items-center justify-between gap-3 cursor-pointer py-1 px-1 rounded-md hover:bg-gray-50 transition-colors select-none"
                      >
                        <span className="flex items-center gap-3">
                          <input
                            id={inputId}
                            type="checkbox"
                            name="categories"
                            value={category}
                            checked={isChecked}
                            onChange={() => handleCategory(category)}
                            className="h-4 w-4 rounded border-gray-300 text-gray-900 accent-gray-900 focus:ring-gray-900 cursor-pointer"
                          />
                          <span className="font-dm text-sm text-gray-700 tracking-wide">
                            {category.replaceAll("-", " ").toUpperCase()}
                          </span>
                        </span>

                        <IoIosArrowForward className="text-gray-400 size-4 shrink-0" />
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="py-5 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-dm font-semibold">Colors</h4>
                  <IoIosArrowDown className="size-4" />
                </div>
                <div className="grid grid-cols-7 gap-3">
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
                      type="button"
                      style={{ backgroundColor: color }}
                      className="w-5 h-5 rounded-full border border-gray-200"
                    />
                  ))}
                </div>
              </div>

              <div className="py-5 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-dm font-semibold">Size</h4>
                  <IoIosArrowDown className="size-4" />
                </div>
                <div className="flex flex-wrap gap-2">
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
                      type="button"
                      className="font-dm text-xs text-gray-500 bg-gray-100 px-3 py-2 rounded-full"
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="py-5">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-dm font-semibold">Dress Style</h4>
                  <IoIosArrowDown className="size-4" />
                </div>
                <div className="flex flex-col gap-4">
                  {["Casual", "Formal", "Party", "Gym"].map((style) => (
                    <div
                      key={style}
                      className="flex items-center justify-between"
                    >
                      <span className="font-dm text-sm text-gray-500">
                        {style}
                      </span>
                      <IoIosArrowForward className="size-4 text-gray-400" />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleApplyFilter}
                className="w-full bg-black text-white font-dm text-sm py-3 rounded-full hover:bg-gray-800 transition-colors cursor-pointer"
              >
                Apply Filter
              </button>
            </div>

            <div className="w-full lg:w-3/4 xl:w-[77%]">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="font-dm font-bold text-2xl md:text-3xl">
                    {appliedCategories.length === 1
                      ? appliedCategories[0].replaceAll("-", " ").toUpperCase()
                      : "Casual"}
                  </h1>
                  <span className="font-dm text-xs md:text-sm text-gray-400">
                    Showing {filteredProducts.length} of {products.length} Products
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-dm text-sm text-gray-400">Sort by:</span>
                  <button
                    type="button"
                    className="flex items-center gap-2 font-dm text-sm"
                  >
                    Most Popular
                    <IoIosArrowDown className="size-4" />
                  </button>
                </div>
              </div>

              {loading && (
                <div className="text-center py-10 font-dm text-gray-500">
                  Products Loading...
                </div>
              )}

              {error && (
                <div className="text-center py-10 font-dm text-red-500">
                  Failed to load products.
                </div>
              )}

              {!loading && !error && filteredProducts.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-gray-200 rounded-2xl font-dm text-gray-500">
                  Selected categories ke liye koi product nahi mila.
                </div>
              ) : (
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-3 gap-x-4 gap-y-8">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between border-t border-gray-200 mt-10 pt-5">
                <button
                  type="button"
                  className="flex items-center gap-2 border border-gray-200 rounded-full py-2 px-4 font-dm text-sm"
                >
                  ←<span className="hidden sm:block">Previous</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="w-8 h-8 rounded-lg bg-gray-100 font-dm text-sm"
                  >
                    1
                  </button>
                  <button
                    type="button"
                    className="w-8 h-8 font-dm text-sm text-gray-500"
                  >
                    2
                  </button>
                  <button
                    type="button"
                    className="w-8 h-8 font-dm text-sm text-gray-500"
                  >
                    3
                  </button>
                  <span className="text-gray-400">...</span>
                  <button
                    type="button"
                    className="w-8 h-8 font-dm text-sm text-gray-500"
                  >
                    10
                  </button>
                </div>
                <button
                  type="button"
                  className="flex items-center gap-2 border border-gray-200 rounded-full py-2 px-4 font-dm text-sm"
                >
                  <span className="hidden sm:block">Next</span>→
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