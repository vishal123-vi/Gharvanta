import { Order } from '../models/Order.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getRiderDashboard = asyncHandler(async (req, res) => {
  const [availablePickups, myDeliveries] = await Promise.all([
    Order.countDocuments({
      assignedRider: null,
      orderStatus: { $in: ['CONFIRMED', 'PACKED'] },
    }),
    Order.find({ assignedRider: req.user._id }).sort({ createdAt: -1 }),
  ]);

  let activeDeliveries = 0;
  let completedDeliveries = 0;
  let codCashCollected = 0;

  for (const order of myDeliveries) {
    if (order.orderStatus === 'DELIVERED') {
      completedDeliveries += 1;
      if (order.paymentMethod === 'COD' && order.paymentStatus === 'PAID') {
        codCashCollected += order.pricing?.grandTotal || 0;
      }
    } else if (order.orderStatus !== 'CANCELLED') {
      activeDeliveries += 1;
    }
  }

  res.json({
    success: true,
    stats: {
      availablePickups,
      activeDeliveries,
      completedDeliveries,
      codCashCollected,
    },
  });
});

export const listAvailablePickups = asyncHandler(async (_req, res) => {
  const orders = await Order.find({
    assignedRider: null,
    orderStatus: { $in: ['CONFIRMED', 'PACKED'] },
  })
    .sort({ createdAt: 1 })
    .limit(50);

  res.json({ success: true, orders });
});

export const listMyDeliveries = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? { assignedRider: { $ne: null } } : { assignedRider: req.user._id };
  const orders = await Order.find(filter).sort({ updatedAt: -1 }).limit(100);
  res.json({ success: true, orders });
});

export const acceptDeliveryOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOneAndUpdate(
    {
      _id: req.params.id,
      assignedRider: null,
      user: { $ne: req.user._id },
      orderStatus: { $in: ['CONFIRMED', 'PACKED'] },
    },
    {
      $set: {
        assignedRider: req.user._id,
        assignedRiderName: req.user.name,
        assignedRiderPhone: req.user.phone || '',
        orderStatus: 'OUT_FOR_DELIVERY',
      },
      $push: {
        statusHistory: {
          status: 'OUT_FOR_DELIVERY',
          note: `Picked up by rider ${req.user.name}`,
        },
      },
    },
    { new: true }
  );

  if (!order) {
    throw new ApiError(
      409,
      'Ye order ya toh kisi aur rider ne accept kar liya hai ya pickup ke liye ready nahi hai'
    );
  }

  res.json({ success: true, message: 'Delivery assigned!', order });
});

export const updateDeliveryStatus = asyncHandler(async (req, res) => {
  const { orderStatus, deliveryProofNote } = req.body;
  if (!['OUT_FOR_DELIVERY', 'DELIVERED'].includes(orderStatus)) {
    throw new ApiError(400, 'Rider sirf OUT_FOR_DELIVERY ya DELIVERED mark kar sakta hai');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order nahi mila');
  }

  const isAssignedRider =
    order.assignedRider && String(order.assignedRider) === String(req.user._id);
  if (!isAssignedRider && req.user.role !== 'admin') {
    throw new ApiError(403, 'Ye delivery aapke naam par assigned nahi hai');
  }

  if (order.orderStatus === 'CANCELLED' || order.orderStatus === 'DELIVERED') {
    throw new ApiError(400, `Order pehle se ${order.orderStatus} hai`);
  }

  order.orderStatus = orderStatus;
  if (deliveryProofNote) {
    order.deliveryProofNote = String(deliveryProofNote).trim();
  }
  if (orderStatus === 'DELIVERED' && order.paymentMethod === 'COD') {
    order.paymentStatus = 'PAID';
  }

  order.statusHistory.push({
    status: orderStatus,
    note:
      deliveryProofNote ||
      (orderStatus === 'DELIVERED'
        ? `Delivered & COD collected by ${req.user.name}`
        : `Out for delivery with ${req.user.name}`),
  });

  await order.save();
  res.json({ success: true, order });
});
