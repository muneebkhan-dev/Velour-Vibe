import React from "react"
import Breadcrumb from "../../Components/Breadcrumb"
import ProductHero from "./Components/ProductHero"
import ProductInfoTabs from "./Components/ProductInfoTabs"
import { useLocation, useParams } from "react-router-dom"

const ProductDetails = ({ products = [] }) => {
  const { id } = useParams()
  const location = useLocation()

  const product =
    location.state?.product ||
    products.find((item) => String(item.id) === String(id))

  return (
    <>
      <Breadcrumb
        category={product?.category || product?.gender || location.state?.category}
        currentPage={product?.title || product?.name || `Product #${id}`}
      />
      <ProductHero id={id} product={product} />
      <ProductInfoTabs product={product} />
    </>
  )
}

export default ProductDetails