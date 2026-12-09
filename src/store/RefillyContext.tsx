"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  DEMO_TODAY_ISO,
  addDays,
  applyEarlyDepletionFeedback,
  applySnoozeFeedback,
  formatKoreanMonthDay,
  formatShortDotDate,
} from "@/domain/cycleEngine";
import {
  INITIAL_ITEMS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PROFILE,
} from "@/domain/seedData";
import type {
  AlternativeProduct,
  MallComparisonOption,
  NotificationItem,
  OrderMethodTag,
  OrderRecord,
  ProductIconKey,
  UserItem,
  UserProfile,
} from "@/domain/types";

interface RefillyState {
  items: UserItem[];
  orders: OrderRecord[];
  notifications: NotificationItem[];
  profile: UserProfile;
  lastCompletedOrder: OrderRecord | null;
}

interface PlaceOrderParams {
  itemId: string;
  mallName?: string;
  totalPrice?: number;
  etaLabel?: string;
  method?: OrderMethodTag;
  switchToMall?: MallComparisonOption;
  selectedAlt?: AlternativeProduct;
  altMode?: "once" | "switch";
}

interface AddCustomItemParams {
  shortName: string;
  fullName: string;
  mallName: string;
  productUrl: string;
  price: number;
  unitTypeLabel: string;
  unitPrice: number;
  cycleDays: number;
  icon: ProductIconKey;
}

interface RefillyContextValue {
  hydrated: boolean;
  items: UserItem[];
  orders: OrderRecord[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  profile: UserProfile;
  lastCompletedOrder: OrderRecord | null;
  getItem: (id: string) => UserItem | undefined;
  completeOnboarding: (selectedIds: string[], profilePatch?: Partial<UserProfile>) => void;
  updateItemSettings: (
    itemId: string,
    patch: Partial<Pick<UserItem, "leadDays" | "nightMute" | "cycleDays" | "paused">>
  ) => void;
  snoozeItem: (itemId: string, days?: number) => { title: string; body: string } | null;
  markEarlyDepletion: (itemId: string) => { title: string; body: string } | null;
  decideWaterDeal: (itemId: string, decision: "stocked" | "wait") => void;
  placeOrder: (params: PlaceOrderParams) => OrderRecord | null;
  addCustomItem: (params: AddCustomItemParams) => UserItem;
  removeItem: (itemId: string) => void;
  markNotificationRead: (notiId: string) => void;
  markAllNotificationsRead: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  resetDemo: () => void;
}

const STORAGE_KEY = "refilly_mvp_state_v1";

function createInitialState(): RefillyState {
  return {
    items: INITIAL_ITEMS,
    orders: INITIAL_ORDERS,
    notifications: INITIAL_NOTIFICATIONS,
    profile: INITIAL_PROFILE,
    lastCompletedOrder: null,
  };
}

const RefillyContext = createContext<RefillyContextValue | null>(null);

export function RefillyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<RefillyState>(createInitialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<RefillyState>;
        if (parsed.items && parsed.items.length > 0) {
          setState((prev) => ({
            ...prev,
            ...parsed,
          }));
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state, hydrated]);

  const getItem = (id: string) => state.items.find((it) => it.id === id);

  const completeOnboarding = (
    selectedIds: string[],
    profilePatch?: Partial<UserProfile>
  ) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((it) => ({
        ...it,
        paused: selectedIds.length > 0 ? !selectedIds.includes(it.id) : false,
        selectedInOnboarding: selectedIds.includes(it.id),
      })),
      profile: {
        ...prev.profile,
        ...profilePatch,
        onboardingCompleted: true,
      },
    }));
  };

  const updateItemSettings = (
    itemId: string,
    patch: Partial<Pick<UserItem, "leadDays" | "nightMute" | "cycleDays" | "paused">>
  ) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === itemId ? { ...it, ...patch } : it
      ),
    }));
  };

  const snoozeItem = (itemId: string, days = 5) => {
    const target = state.items.find((it) => it.id === itemId);
    if (!target) return null;
    const { updated, feedbackTitle, feedbackBody } = applySnoozeFeedback(
      target,
      days
    );
    setState((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === itemId ? updated : it)),
    }));
    return { title: feedbackTitle, body: feedbackBody };
  };

  const markEarlyDepletion = (itemId: string) => {
    const target = state.items.find((it) => it.id === itemId);
    if (!target) return null;
    const { updated, feedbackTitle, feedbackBody } =
      applyEarlyDepletionFeedback(target, DEMO_TODAY_ISO);
    setState((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === itemId ? updated : it)),
    }));
    return { title: feedbackTitle, body: feedbackBody };
  };

  const decideWaterDeal = (itemId: string, decision: "stocked" | "wait") => {
    setState((prev) => {
      const target = prev.items.find((it) => it.id === itemId);
      if (!target || !target.deal) return prev;

      const updatedItems = prev.items.map((it) => {
        if (it.id !== itemId || !it.deal) return it;
        if (decision === "stocked") {
          const extendedDepletion = addDays(it.nextDepletionDate, it.cycleDays);
          return {
            ...it,
            nextDepletionDate: extendedDepletion,
            deal: { ...it.deal, decision: "stocked" as const },
            purchaseLogs: [
              {
                id: `log-${Date.now()}`,
                date: formatShortDotDate(DEMO_TODAY_ISO),
                isoDate: DEMO_TODAY_ISO,
                how: "특가 미리구매" as const,
                price: it.deal.dealPrice,
                mall: it.mallName,
                itemName: it.fullName,
              },
              ...it.purchaseLogs,
            ],
          };
        }
        return {
          ...it,
          deal: { ...it.deal, decision: "wait" as const },
        };
      });

      const nextOrders =
        decision === "stocked"
          ? [
              {
                id: `ord-${Date.now()}`,
                itemId: target.id,
                itemName: target.fullName,
                icon: target.icon,
                mallName: target.mallName,
                totalPrice: target.deal.dealPrice,
                orderedAt: DEMO_TODAY_ISO,
                etaLabel: "내일 도착",
                nextAlertDateLabel: formatKoreanMonthDay(
                  addDays(
                    addDays(target.nextDepletionDate, target.cycleDays),
                    -target.leadDays
                  )
                ),
                status: "결제 완료" as const,
                method: "특가 미리구매" as const,
              },
              ...prev.orders,
            ]
          : prev.orders;

      return {
        ...prev,
        items: updatedItems,
        orders: nextOrders,
      };
    });
  };

  const placeOrder = (params: PlaceOrderParams): OrderRecord | null => {
    const target = state.items.find((it) => it.id === params.itemId);
    if (!target) return null;

    const mallName =
      params.mallName ??
      params.switchToMall?.name ??
      params.selectedAlt?.mall ??
      target.mallName;
    const totalPrice =
      params.totalPrice ??
      params.switchToMall?.totalPrice ??
      params.selectedAlt?.price ??
      target.price;
    const etaLabel =
      params.etaLabel ??
      params.switchToMall?.etaLabel ??
      params.selectedAlt?.etaLabel ??
      target.etaLabel;
    const itemName =
      params.selectedAlt ? params.selectedAlt.name : target.fullName;

    let method: OrderMethodTag = params.method ?? "바로 결제";
    if (params.switchToMall && params.switchToMall.name !== target.mallName) {
      method = "최저가 전환";
    } else if (params.selectedAlt) {
      method = params.altMode === "switch" ? "구매처 전환" : "대체 1회";
    }

    const nextDepletion = addDays(DEMO_TODAY_ISO, target.cycleDays);
    const nextAlertIso = addDays(nextDepletion, -target.leadDays);
    const nextAlertDateLabel = formatKoreanMonthDay(nextAlertIso);

    const record: OrderRecord = {
      id: `ord-${Date.now()}`,
      itemId: target.id,
      itemName,
      icon: target.icon,
      mallName,
      totalPrice,
      orderedAt: DEMO_TODAY_ISO,
      etaLabel: etaLabel.includes("도착") ? etaLabel : `${etaLabel} 도착`,
      nextAlertDateLabel,
      status: "결제 완료",
      method,
    };

    setState((prev) => {
      const nextItems = prev.items.map((it) => {
        if (it.id !== target.id) return it;
        const baseUpdate: UserItem = {
          ...it,
          lastOrderDate: DEMO_TODAY_ISO,
          nextDepletionDate: nextDepletion,
          snoozeStreak: 0,
          caseType: "NORMAL",
          purchaseLogs: [
            {
              id: `log-${Date.now()}`,
              date: formatShortDotDate(DEMO_TODAY_ISO),
              isoDate: DEMO_TODAY_ISO,
              how: method,
              price: totalPrice,
              mall: mallName,
              itemName,
            },
            ...it.purchaseLogs,
          ],
        };

        if (params.switchToMall) {
          baseUpdate.mallName = params.switchToMall.name;
          baseUpdate.price = params.switchToMall.price;
          baseUpdate.previousPrice = params.switchToMall.price;
          baseUpdate.shippingFee = params.switchToMall.shippingFee;
          baseUpdate.productUrl = params.switchToMall.url;
          baseUpdate.priceIncreasePct = undefined;
        }

        if (params.selectedAlt) {
          if (params.altMode === "switch") {
            baseUpdate.fullName = params.selectedAlt.name;
            baseUpdate.mallName = params.selectedAlt.mall;
            baseUpdate.price = params.selectedAlt.price;
            baseUpdate.previousPrice = params.selectedAlt.price;
            baseUpdate.unitPrice = params.selectedAlt.unitPrice;
            baseUpdate.productUrl = params.selectedAlt.url;
            baseUpdate.restockWatch = false;
          } else {
            // 이번 한 번만 대체 — 재입고 감시 유지
            baseUpdate.restockWatch = true;
          }
        }

        return baseUpdate;
      });

      const nextNotifications = prev.notifications.map((n) =>
        n.itemId === target.id ? { ...n, read: true } : n
      );

      return {
        ...prev,
        items: nextItems,
        orders: [record, ...prev.orders],
        notifications: nextNotifications,
        lastCompletedOrder: record,
      };
    });

    return record;
  };

  const addCustomItem = (params: AddCustomItemParams): UserItem => {
    const newItem: UserItem = {
      id: `custom-${Date.now()}`,
      shortName: params.shortName,
      fullName: params.fullName,
      icon: params.icon,
      mallName: params.mallName,
      productUrl: params.productUrl,
      price: params.price,
      previousPrice: params.price,
      shippingFee: 0,
      etaLabel: "내일",
      unitTypeLabel: params.unitTypeLabel,
      unitPrice: params.unitPrice,
      cycleDays: params.cycleDays,
      leadDays: 2,
      nightMute: true,
      lastOrderDate: DEMO_TODAY_ISO,
      nextDepletionDate: addDays(DEMO_TODAY_ISO, params.cycleDays),
      snoozeStreak: 0,
      caseType: "NORMAL",
      selectedInOnboarding: true,
      cycleHistory: [{ month: "12월", days: params.cycleDays }],
      purchaseLogs: [],
    };
    setState((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
    return newItem;
  };

  const removeItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== itemId),
    }));
  };

  const markNotificationRead = (notiId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notiId ? { ...n, read: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const resetDemo = () => {
    const fresh = createInitialState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const unreadNotificationCount = state.notifications.filter((n) => !n.read).length;

  return (
    <RefillyContext.Provider
      value={{
        hydrated,
        items: state.items,
        orders: state.orders,
        notifications: state.notifications,
        unreadNotificationCount,
        profile: state.profile,
        lastCompletedOrder: state.lastCompletedOrder,
        getItem,
        completeOnboarding,
        updateItemSettings,
        snoozeItem,
        markEarlyDepletion,
        decideWaterDeal,
        placeOrder,
        addCustomItem,
        removeItem,
        markNotificationRead,
        markAllNotificationsRead,
        updateProfile,
        resetDemo,
      }}
    >
      {children}
    </RefillyContext.Provider>
  );
}

export function useRefilly() {
  const ctx = useContext(RefillyContext);
  if (!ctx) {
    throw new Error("useRefilly must be used within RefillyProvider");
  }
  return ctx;
}
