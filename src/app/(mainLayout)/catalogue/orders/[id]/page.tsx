"use client";

import OrderDeskPage from "@/src/components/order-management/OrderDeskPage";
import { useParams } from "next/navigation";

export default function Page() {
  const params = useParams();
  const orderId = params?.id as string;

  return <OrderDeskPage orderId={orderId} />;
}
