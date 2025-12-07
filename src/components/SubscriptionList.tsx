import React, { useState } from "react";
import { Subscription } from "../types";
import { Trash2, Edit2, Search, Mail } from "lucide-react";

interface SubscriptionListProps {
  subscriptions: Subscription[];
  onDelete: (id: string) => void;
  onEdit: (subscription: Subscription) => void;
}

const SubscriptionList: React.FC<SubscriptionListProps> = ({
  subscriptions,
  onDelete,
  onEdit,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredSubscriptions = subscriptions.filter((sub) => {
    const term = searchTerm.toLowerCase();
    return (
      sub.name.toLowerCase().includes(term) ||
      sub.category.toLowerCase().includes(term) ||
      (sub.email && sub.email.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-3">
        <Search className="text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Search by service, category, or account email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 bg-transparent outline-none text-slate-700 placeholder-slate-400"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-sm uppercase tracking-wider">
                <th className="p-4 font-semibold">Service</th>
                <th className="p-4 font-semibold">Cost</th>
                <th className="p-4 font-semibold">Cycle</th>
                <th className="p-4 font-semibold">Next Payment</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSubscriptions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">
                    {searchTerm
                      ? "No matching subscriptions found."
                      : "No subscriptions found. Add one to get started!"}
                  </td>
                </tr>
              ) : (
                filteredSubscriptions.map((sub) => (
                  <tr
                    key={sub.id}
                    className="hover:bg-slate-50 transition-colors group"
                  >
                    <td className="p-4">
                      <div>
                        <p className="font-semibold text-slate-800">
                          {sub.name}
                        </p>
                        <div className="flex flex-col gap-0.5">
                          <p className="text-xs text-slate-500">
                            {sub.category}
                          </p>
                          {sub.email && (
                            <div className="flex items-center text-xs text-slate-400 mt-0.5">
                              <Mail size={10} className="mr-1" />
                              {sub.email}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-medium text-slate-700">
                      {sub.currency}
                      {sub.price}
                    </td>
                    <td className="p-4 text-slate-600 capitalize">
                      {sub.billingCycle}
                    </td>
                    <td className="p-4 text-slate-600">
                      {new Date(sub.nextPaymentDate).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => onEdit(sub)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(sub.id);
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionList;
