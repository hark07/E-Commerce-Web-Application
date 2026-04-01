import express from "express";
import authUser from "../middleware/authUser.js";
import authSeller from "../middleware/authSeller.js";

import {
  placeOrderCOD,
  getUserOrders,
  getAllOrders,
  getRecentOrders,
  placeOrderStripe,
} from "../controllers/orderController.js";

const orderRouter = express.Router();

orderRouter.post("/cod", authUser, placeOrderCOD);
orderRouter.post("/stripe", authUser, placeOrderStripe);

orderRouter.get("/user", authUser, getUserOrders);
orderRouter.get("/all", authSeller, getAllOrders);
orderRouter.get("/recent", authSeller, getRecentOrders);

export default orderRouter;