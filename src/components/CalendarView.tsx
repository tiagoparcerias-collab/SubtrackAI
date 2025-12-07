import React from "react";
import { Subscription } from "../types";

interface CalendarViewProps {
  subscriptions: Subscription[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ subscriptions }) => {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const paddingDays = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  // Helper to find subs due on a specific day of the CURRENT month
  const getSubsForDay = (day: number) => {
    return subscriptions.filter((sub) => {
      const paymentDate = new Date(sub.nextPaymentDate);
      // For simplicity in this demo, assuming standard monthly recurrence mapping
      // In a real app, you'd calculate strict recurrence rules
      if (sub.billingCycle === "monthly") {
        return paymentDate.getDate() === day;
      } else if (sub.billingCycle === "yearly") {
        return (
          paymentDate.getMonth() === currentMonth &&
          paymentDate.getDate() === day
        );
      }
      return false;
    });
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800">
          {monthNames[currentMonth]} {currentYear}
        </h2>
        <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
          Upcoming Payments
        </span>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-2 text-center text-sm font-semibold text-slate-500">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {paddingDays.map((d) => (
          <div key={`pad-${d}`} className="h-24 bg-transparent"></div>
        ))}

        {daysArray.map((day) => {
          const subs = getSubsForDay(day);
          const isToday = day === today.getDate();

          return (
            <div
              key={day}
              className={`h-24 border rounded-lg p-2 flex flex-col relative ${
                isToday
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-100 bg-white"
              }`}
            >
              <span
                className={`text-sm font-medium ${
                  isToday ? "text-blue-600" : "text-slate-700"
                }`}
              >
                {day}
              </span>

              <div className="flex-1 overflow-y-auto mt-1 space-y-1 scrollbar-hide">
                {subs.map((sub) => (
                  <div
                    key={sub.id}
                    className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded truncate"
                    title={`${sub.name} - ${sub.currency}${sub.price}`}
                  >
                    {sub.name}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarView;
