import React, { useState } from 'react';
import { useCustomerSession } from '@/contexts/CustomerSessionContext';
import { Card, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import {
  Bell,
  Star,
  CheckCircle2,
  Send,
} from 'lucide-react';

export const NotificationsReviews: React.FC = () => {
  const {
    customer,
    industry,
    notifications,
    reviews,
    markNotificationRead,
    addReview,
  } = useCustomerSession();

  const [activeSubTab, setActiveSubTab] = useState<'notifications' | 'reviews'>('notifications');
  const [rating, setRating] = useState<number>(5);
  const [serviceType, setServiceType] = useState('Emergency Breakdown Response');
  const [engineerName, setEngineerName] = useState('K. Venkat Rao');
  const [comment, setComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    addReview({
      rating,
      serviceType,
      engineerName,
      comments: comment.trim(),
      customerName: customer.contactPerson,
      companyName: customer.companyName,
      industry,
    });

    setComment('');
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Sub Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('notifications')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === 'notifications'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Plant Service Notifications</span>
            {unreadCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-extrabold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('reviews')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === 'reviews'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>Technician Ratings & Feedback ({reviews.length})</span>
          </button>
        </div>

        <span className="text-xs text-slate-500 font-mono">
          Customer: {customer.companyName}
        </span>
      </div>

      {/* View 1: Notifications Center */}
      {activeSubTab === 'notifications' && (
        <Card variant="default" className="divide-y divide-slate-100">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex items-start justify-between gap-4 transition-colors ${
                !n.read ? 'bg-amber-50/40' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    n.type === 'alert'
                      ? 'bg-amber-100 text-amber-800'
                      : n.type === 'reminder'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{n.title}</span>
                    {!n.read && (
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-500 text-slate-950 uppercase">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">{n.description}</p>
                  <div className="text-[11px] text-slate-400 font-mono">{n.timestamp}</div>
                </div>
              </div>

              {!n.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="text-xs text-amber-700 hover:text-amber-900 font-medium whitespace-nowrap"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </Card>
      )}

      {/* View 2: Reviews & Ratings */}
      {activeSubTab === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Submit Review Card (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <Card variant="default" className="p-6 space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span>Rate Your VPE Field Service</span>
                </CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Your feedback helps maintain engineering precision standards.
                </p>
              </div>

              {reviewSubmitted && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Review recorded in customer demo session! Thank you.</span>
                </div>
              )}

              <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
                {/* 5-Star Rating Selector */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">Overall Technician Rating</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 focus:outline-none transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= rating
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-slate-200'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-slate-700 ml-2">{rating} of 5 Stars</span>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Service Performed</label>
                  <input
                    type="text"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Lead Field Engineer</label>
                  <input
                    type="text"
                    value={engineerName}
                    onChange={(e) => setEngineerName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Your Detailed Comments</label>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Describe speed of response, technician skill, precision tooling..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <Button
                  type="submit"
                  variant="industrial"
                  size="md"
                  fullWidth
                  rightIcon={<Send className="w-4 h-4" />}
                >
                  Submit Service Rating
                </Button>
              </form>
            </Card>
          </div>

          {/* Existing Verified Reviews (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
              Recorded Testimonials & Field Sign-Off Reviews
            </h3>

            <div className="space-y-3">
              {reviews.map((rev) => (
                <Card key={rev.id} variant="default" className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating
                                ? 'text-amber-500 fill-amber-500'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">{rev.serviceType}</h4>
                      <p className="text-xs text-slate-500">Engineer: {rev.engineerName}</p>
                    </div>

                    <span className="text-xs text-slate-400 font-mono">{rev.date}</span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                    "{rev.comments}"
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                    <span>
                      <strong className="text-slate-900">{rev.customerName}</strong> ({rev.companyName})
                    </span>
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Verified Work Order
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
