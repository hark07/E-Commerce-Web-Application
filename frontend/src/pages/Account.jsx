import React, { useEffect, useState } from "react";
import {
  HiUser,
  HiLocationMarker,
  HiHeart,
  HiClipboardList,
  HiLogout,
} from "react-icons/hi";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useAppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import toast from "react-hot-toast";

const Account = () => {
  const { axios, currency, user: contextUser } = useAppContext();

  const [user, setUser] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");

  // ===== Address State =====
  const [addressForm, setAddressForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });
  const [addresses, setAddresses] = useState([]);

  // ===== Orders State =====
  const [myOrders, setMyOrders] = useState([]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await axios.get("/api/user/profile", { withCredentials: true });
        if (data.success) setUser(data.user);
      } catch (error) {
        toast.error(error.message || "Failed to fetch user");
      }
    };
    fetchUser();
  }, [axios]);

  // Fetch addresses when address tab is active
  useEffect(() => {
    if (activeTab === "address") fetchAddresses();
    if (activeTab === "orders") fetchMyOrders();
  }, [activeTab]);

  // ===== Fetch Addresses =====
  const fetchAddresses = async () => {
    try {
      const { data } = await axios.get("/api/address/get");
      if (data.success) setAddresses(data.addresses);
    } catch (error) {
      toast.error(error.message);
    }
  };

  // ===== Address Handlers =====
  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddressForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post("/api/address/add", { address: addressForm });
      if (data.success) {
        toast.success("Address added successfully!");
        setAddressForm({
          firstName: "",
          lastName: "",
          email: "",
          street: "",
          city: "",
          state: "",
          zipcode: "",
          country: "",
          phone: "",
        });
        fetchAddresses();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // ===== Fetch Orders =====
  const fetchMyOrders = async () => {
    try {
      const { data } = await axios.get("/api/order/user", { withCredentials: true });
      if (data.success) setMyOrders(data.orders);
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (!user) return <p className="text-center mt-10">Loading...</p>;

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    toast.success("Profile saved successfully!");
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 lg:p-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ================= LEFT SIDEBAR ================= */}
        <div className="bg-white shadow-md rounded-xl border border-gray-100">
          <div className="flex flex-col items-center py-6 px-4">
            <img
              src={assets.profile_icon}
              alt="User"
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full"
            />
            <h2 className="text-lg sm:text-xl font-semibold mt-3 text-center">{user.name}</h2>
            <p className="text-gray-500 text-xs sm:text-sm text-center">{user.email}</p>
          </div>

          <div className="border-t p-2 space-y-1">
            {[
              { key: "profile", label: "My Profile", icon: HiUser },
              { key: "address", label: "Address", icon: HiLocationMarker },
              { key: "wishlist", label: "My List", icon: HiHeart },
              { key: "orders", label: "My Orders", icon: HiClipboardList },
              { key: "logout", label: "Logout", icon: HiLogout },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-3 px-4 py-3 w-full rounded-lg ${
                  activeTab === tab.key ? "bg-gray-100 font-semibold" : "hover:bg-gray-100"
                }`}
              >
                <tab.icon className="text-lg" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ================= RIGHT CONTENT ================= */}
        <div className="lg:col-span-2 bg-white shadow-md rounded-xl p-6 sm:p-8 border border-gray-100">

          {/* ===== PROFILE ===== */}
          {activeTab === "profile" && (
            <>
              <h2 className="text-xl sm:text-2xl font-semibold mb-6">My Profile</h2>
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                <div>
                  <label className="text-gray-600 font-semibold">Full Name</label>
                  <input type="text" value={user.name} readOnly className="w-full mt-1 px-4 py-3 border rounded-md"/>
                </div>
                <div>
                  <label className="text-gray-600 font-semibold">Email</label>
                  <input type="email" value={user.email} readOnly className="w-full mt-1 px-4 py-3 border rounded-md"/>
                </div>
                <div className="relative">
                  <label className="text-gray-600 font-semibold">Password</label>
                  <input type={showPassword ? "text" : "password"} value={user.password} readOnly className="w-full mt-1 px-4 py-3 border rounded-md"/>
                  <span className="absolute right-4 top-[45px] cursor-pointer" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                </div>
                <button type="submit" className="px-6 py-3 bg-red-500 text-white rounded-md font-semibold">
                  SAVE PROFILE
                </button>
              </form>
            </>
          )}

          {/* ===== ADDRESS ===== */}
          {activeTab === "address" && (
            <div className="max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
              <h2 className="text-xl font-semibold mb-4">Your Addresses</h2>

              {addresses.length === 0 ? (
                <p className="text-gray-500 mb-4">No addresses added yet.</p>
              ) : (
                <div className="space-y-3 mb-6">
                  {addresses.map((addr) => (
                    <div key={addr._id} className="border p-3 rounded-md bg-gray-50 shadow-sm">
                      <p><strong>{addr.firstName} {addr.lastName}</strong></p>
                      <p>{addr.street}, {addr.city}, {addr.state}</p>
                      <p>{addr.zipcode}, {addr.country}</p>
                      <p>Email: {addr.email}</p>
                      <p>Phone: {addr.phone}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddressSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" name="firstName" value={addressForm.firstName} onChange={handleAddressChange} placeholder="First Name" className="border p-2 rounded" required/>
                  <input type="text" name="lastName" value={addressForm.lastName} onChange={handleAddressChange} placeholder="Last Name" className="border p-2 rounded" required/>
                </div>
                <input type="email" name="email" value={addressForm.email} onChange={handleAddressChange} placeholder="Email" className="border p-2 rounded w-full" required/>
                <input type="text" name="street" value={addressForm.street} onChange={handleAddressChange} placeholder="Street Address" className="border p-2 rounded w-full" required/>
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" name="city" value={addressForm.city} onChange={handleAddressChange} placeholder="City" className="border p-2 rounded" required/>
                  <input type="text" name="state" value={addressForm.state} onChange={handleAddressChange} placeholder="State" className="border p-2 rounded" required/>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" name="zipcode" value={addressForm.zipcode} onChange={handleAddressChange} placeholder="Zip Code" className="border p-2 rounded" required/>
                  <input type="text" name="country" value={addressForm.country} onChange={handleAddressChange} placeholder="Country" className="border p-2 rounded" required/>
                </div>
                <input type="text" name="phone" value={addressForm.phone} onChange={handleAddressChange} placeholder="Phone Number" className="border p-2 rounded w-full" required/>
                <button type="submit" className="bg-red-500 text-white px-4 py-2 rounded">Save Address</button>
              </form>
            </div>
          )}

          {/* ===== WISHLIST ===== */}
          {activeTab === "wishlist" && (
            <>
              <h2 className="text-xl font-semibold mb-4">My Wishlist</h2>
              <p className="text-gray-500">No items in wishlist.</p>
            </>
          )}

          {/* ===== ORDERS ===== */}
          {activeTab === "orders" && (
            <div className="max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
              <h2 className="text-xl font-semibold mb-4">My Orders</h2>
              {myOrders.length === 0 ? (
                <p className="text-gray-500">No orders found.</p>
              ) : (
                myOrders.map((order) => (
                  <div key={order._id} className="border border-gray-300 rounded-lg mb-10 p-4 py-5 w-full">
                    <h4 className="flex justify-between text-[18px] md:items-center text-gray-400 md:font-medium max-md:flex-col">
                      <span className="truncate">Order Id: {order._id}</span>
                      <span>Payment: {order.paymentType}</span>
                      <span>Total Amount: {currency}{order.amount}</span>
                    </h4>

                    {order.items.map((item, idx) => (
                      <div key={idx} className={`relative bg-white text-gray-500/70 flex flex-col md:flex-row md:items-center justify-between p-4 py-5 md:gap-16 w-full ${idx !== order.items.length - 1 ? "border-b border-gray-300" : ""}`}>
                        <div className="flex items-center mb-4 md:mb-0">
                          <div className="border rounded-lg">
                            <img
                              src={Array.isArray(item.product.images) ? item.product.images[0] : item.product.images}
                              className="w-16 h-16"
                              alt={item.product.name}
                            />
                          </div>
                          <div className="ml-4 max-w-[200px]">
                            <h2 className="text-sm font-medium text-gray-800">{item.product.name}</h2>
                            <p>Category: {item.product.category}</p>
                          </div>
                        </div>

                        <div className="flex flex-col justify-center md:ml-8 mb-4 md:mb-0 text-gray-600">
                          <p>Quantity: {item.quantity || 1}</p>
                          <p>Status: {order.status}</p>
                          <p>Date: {new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>

                        <p className="text-primary text-lg font-medium">Amount: {currency}{item.product.offerPrice * (item.quantity || 1)}</p>
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
          )}

          {/* ===== LOGOUT ===== */}
          {activeTab === "logout" && (
            <>
              <h2 className="text-xl font-semibold mb-4">Logout</h2>
              <button
                onClick={() => { localStorage.clear(); window.location.reload(); }}
                className="px-6 py-3 bg-red-500 text-white rounded-md"
              >
                Confirm Logout
              </button>
            </>
          )}

        </div>
      </div>
    </div>
  );
};

export default Account;