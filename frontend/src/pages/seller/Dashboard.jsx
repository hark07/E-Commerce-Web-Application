import React, { useEffect, useState } from "react";
import { FiUsers } from "react-icons/fi";
import { LuBox } from "react-icons/lu";
import { FaShoppingCart, FaMoneyBillWave } from "react-icons/fa";
import { useAppContext } from "../../context/AppContext";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const { axios, currency } = useAppContext();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalRevenue: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);

  // ✅ Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 5;

  // Dashboard stats
  const fetchStats = async () => {
    try {
      const { data } = await axios.get("/api/admin/dashboard-stats", {
        withCredentials: true,
      });

      if (data.success) {
        setStats(data);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  // Recent Orders
  const fetchRecentOrders = async () => {
    try {
      const { data } = await axios.get("/api/order/recent", {
        withCredentials: true,
      });

      if (data.success) {
        setRecentOrders(data.orders);
      }
    } catch (error) {
      console.log("Recent Orders Error:", error.message);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchRecentOrders();
  }, []);

  // ✅ Flatten items (important for pagination)
  const flattenedOrders = recentOrders.flatMap((order) =>
    order.items.map((item) => ({
      ...item,
      orderStatus: order.status,
    })),
  );

  // ✅ Pagination logic
  const indexOfLast = currentPage * ordersPerPage;
  const indexOfFirst = indexOfLast - ordersPerPage;
  const currentItems = flattenedOrders.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(flattenedOrders.length / ordersPerPage);

  return (
    <div className="no-scrollbar flex-1 h-[95vh] overflow-y-scroll flex flex-col justify-between">
      <div className="min-h-screen bg-gray-100 p-4 w-full cursor-pointer">
        <h1 className="text-xl font-bold">Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 md:gap-6 mt-4">
          <div className="rounded-2xl border p-5 bg-white">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
              <Link to="/seller/user">
                <FiUsers size={22} />
              </Link>
            </div>
            <div className="mt-5">
              <span className="text-sm text-gray-500">Total Users</span>
              <h4 className="mt-2 text-xl font-bold">{stats.totalUsers}</h4>
            </div>
          </div>

          <div className="rounded-2xl border p-5 bg-white">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
              <Link to="/seller/order">
                <LuBox size={22} />
              </Link>
            </div>
            <div className="mt-5">
              <span className="text-sm text-gray-500">Total Orders</span>
              <h4 className="mt-2 text-xl font-bold">{stats.totalOrders}</h4>
            </div>
          </div>

          <div className="rounded-2xl border p-5 bg-white">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
              <Link to="/seller/product-list">
                <FaShoppingCart size={22} />
              </Link>
            </div>
            <div className="mt-5">
              <span className="text-sm text-gray-500">Total Products</span>
              <h4 className="mt-2 text-xl font-bold">{stats.totalProducts}</h4>
            </div>
          </div>

          <div className="rounded-2xl border p-5 bg-white">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
              <FaMoneyBillWave size={22} />
            </div>
            <div className="mt-5">
              <span className="text-sm text-gray-500">Total Revenue</span>
              <h4 className="mt-2 text-xl font-bold">
                {currency} {stats.totalRevenue}
              </h4>
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white p-5 rounded-xl shadow-sm mt-6">
          <h2 className="text-lg font-semibold mb-4">Recent Orders</h2>

          <div className="overflow-y-auto max-h-96">
            <table className="w-full border-collapse">
              <thead className="bg-gray-50 sticky top-0 z-10">
                <tr className="text-left border-b border-gray-200">
                  <th className="p-3">Product</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {currentItems.map((item, index) => (
                  <tr key={index} className="border-b border-gray-200">
                    <td className="p-3 flex items-center gap-3">
                      <img
                        src={item?.product?.images?.[0] || "/placeholder.png"}
                        alt={item?.product?.name || "Unknown Product"}
                        className="w-12 h-12 rounded object-cover border"
                      />
                      <span>{item?.product?.name || "Unknown Product"}</span>
                    </td>

                    <td className="p-3">{item?.product?.category || "N/A"}</td>

                    <td className="p-3">
                      {currency} {item?.product?.offerPrice ?? 0}
                    </td>

                    <td className="p-3">
                      <span className="px-3 py-1 rounded bg-green-100 text-green-700 text-sm">
                        {item.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ✅ Pagination */}
          <div className="flex justify-center mt-4 gap-2">
            <button
              className="px-3 py-1 border rounded"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Prev
            </button>

            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                className={`px-3 py-1 border rounded ${
                  currentPage === i + 1 ? "bg-blue-500 text-white" : ""
                }`}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}

            <button
              className="px-3 py-1 border rounded"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
