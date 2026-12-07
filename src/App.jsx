import { Routes, Route } from "react-router-dom"
import Home from "./pages/Home/Home"
import Brands from "./pages/Brands"
import NewArrivals from "./pages/NewArrivals"
import OnSale from "./pages/OnSale"
import MainLayout from "./Layout/MainLayout"
import ProductDetails from "./pages/ProductDetails/ProductDetails"
import Cart from "./pages/Cart"
import Shop from "./pages/shop/shop"

function App({ products = [] }) {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />

        {/* Collection / Category Pages */}
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:gender" element={<Shop />} />

        <Route path="/onsale" element={<OnSale />} />
        <Route path="/onsale/:gender" element={<OnSale />} />

        <Route path="/newarrivals" element={<NewArrivals />} />
        <Route path="/newarrivals/:gender" element={<NewArrivals />} />

        <Route path="/brands" element={<Brands />} />
        <Route path="/brands/:gender" element={<Brands />} />

        {/* Dynamic Product Detail Routes (with section, category, slug & id) */}
        <Route
          path="/:section/:gender/:slug/:id"
          element={<ProductDetails products={products} />}
        />
        <Route
          path="/:section/:slug/:id"
          element={<ProductDetails products={products} />}
        />
        <Route
          path="/products/:id"
          element={<ProductDetails products={products} />}
        />

        <Route path="/cart" element={<Cart />} />
      </Route>
    </Routes>
  )
}

export default App