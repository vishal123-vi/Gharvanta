import {
  ChevronDown,
  Clock,
  Headphones,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Ticket,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { supportApi } from '../../api/supportApi';

const FAQS = [
  {
    q: 'Gharwanta ka saman kitne din me deliver hota hai?',
    a: 'Homemade achar, papad aur masale fresh batch ke hisab se 2 se 5 din me dispatch aur deliver ho jaate hain.',
  },
  {
    q: 'Kya Cash on Delivery (COD) aur UPI dono uplabdh hain?',
    a: 'Haan, gaon aur shahar dono jagah Cash on Delivery pehle se chalu hai, aur UPI payment bhi checkout par use kar sakte hain.',
  },
  {
    q: 'Order ship hone se pehle cancel kaise karein?',
    a: 'My Orders section me jakar Placed ya Packed order par Cancel Order button dabayein. Out for delivery hone ke baad return request raise karein.',
  },
  {
    q: 'Kharab ya damaged product aane par refund kaise milega?',
    a: 'Delivery ke 48 ghante ke andar My Orders me Return / Refund Request daalein ya neeche complaint ticket banayein.',
  },
  {
    q: 'Kya ghar par banane wale sellers Gharwanta se jud sakte hain?',
    a: 'Bilkul! Seller Studio page se apni dukaan register karke aap apna homemade saman poore India me bech sakte hain.',
  },
];

const TICKET_STATUS_STYLE = {
  OPEN: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  IN_PROGRESS: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
  RESOLVED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
};

export function SupportPanel({ onNotify }) {
  const [openFaq, setOpenFaq] = useState(0);
  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  const [form, setForm] = useState({
    orderNumber: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchTickets = async () => {
    setLoadingTickets(true);
    try {
      const data = await supportApi.getTickets();
      setTickets(data.tickets || []);
    } catch (err) {
      onNotify('error', err.message || 'Support tickets load nahi ho sake.');
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) {
      onNotify('error', 'Subject aur complaint detail likhna zaroori hai.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await supportApi.createTicket({
        orderNumber: form.orderNumber.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      if (res.ticket) {
        setTickets((prev) => [res.ticket, ...prev]);
      }
      setForm({ orderNumber: '', subject: '', message: '' });
      onNotify('success', res.message || 'Support ticket darj ho gaya.');
    } catch (err) {
      onNotify('error', err.message || 'Ticket submit karne me dikkat aayi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#EFECE4] pb-4 dark:border-[#2C372D]">
        <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
          Help & Support
        </h2>
        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Koi bhi sawaal, order dikkat ya shikayat yahan bhejein — hamari team madad ke liye taiyar hai.
        </p>
      </div>

      {/* Contact Channels + Timings */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <a
          href="tel:+919876543210"
          className="flex items-center gap-3 rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] p-3.5 transition hover:border-[#166534] dark:border-[#2C372D] dark:bg-[#141A15]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-300">
            <Phone className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-bold text-[#1C1F1A] dark:text-white">Call Support</p>
            <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">+91 98765 43210</p>
          </div>
        </a>

        <a
          href="https://wa.me/919876543210"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] p-3.5 transition hover:border-[#166534] dark:border-[#2C372D] dark:bg-[#141A15]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300">
            <MessageCircle className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-bold text-[#1C1F1A] dark:text-white">WhatsApp Help</p>
            <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">Chat with team</p>
          </div>
        </a>

        <a
          href="mailto:support@gharvanta.in"
          className="flex items-center gap-3 rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] p-3.5 transition hover:border-[#166534] dark:border-[#2C372D] dark:bg-[#141A15]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
            <Mail className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#1C1F1A] dark:text-white">Email Us</p>
            <p className="truncate text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
              support@gharvanta.in
            </p>
          </div>
        </a>
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-emerald-50/70 px-3.5 py-2 text-xs font-medium text-[#166534] dark:bg-emerald-950/30 dark:text-emerald-300">
        <Clock className="h-4 w-4 shrink-0" />
        <span>Support Timing: Monday – Saturday, 9:00 AM to 8:00 PM IST</span>
      </div>

      {/* FAQ Accordion */}
      <div className="space-y-2">
        <p className="flex items-center gap-2 text-sm font-bold text-[#1C1F1A] dark:text-white">
          <Headphones className="h-4 w-4 text-[#166534] dark:text-emerald-400" />
          Frequently Asked Questions (FAQ)
        </p>
        {FAQS.map((faq, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div
              key={faq.q}
              className="overflow-hidden rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] dark:border-[#2C372D] dark:bg-[#141A15]"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs font-bold text-[#1C1F1A] dark:text-white"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-[#E8E3D9] bg-white px-4 py-3 text-xs leading-relaxed text-[#4B5563] dark:border-[#2C372D] dark:bg-[#1E271F] dark:text-[#D1D5DB]">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Complaint / Query Form */}
      <form
        onSubmit={handleSubmitTicket}
        className="space-y-3 rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] p-4 dark:border-[#2C372D] dark:bg-[#141A15]"
      >
        <p className="text-sm font-bold text-[#1C1F1A] dark:text-white">
          Raise Complaint or Query
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#4B5563] dark:text-[#D1D5DB]">
              Order ID (Optional)
            </label>
            <input
              type="text"
              value={form.orderNumber}
              onChange={(e) => setForm((prev) => ({ ...prev, orderNumber: e.target.value }))}
              placeholder="e.g. GW-10023"
              className="w-full rounded-xl border border-[#DFDAD0] bg-white px-3 py-2 text-sm text-[#1C1F1A] outline-none focus:border-[#166534] dark:border-[#2C372D] dark:bg-[#1E271F] dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#4B5563] dark:text-[#D1D5DB]">
              Subject *
            </label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
              placeholder="Delivery delay / Damaged jar / Payment"
              className="w-full rounded-xl border border-[#DFDAD0] bg-white px-3 py-2 text-sm text-[#1C1F1A] outline-none focus:border-[#166534] dark:border-[#2C372D] dark:bg-[#1E271F] dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#4B5563] dark:text-[#D1D5DB]">
            Describe your issue *
          </label>
          <textarea
            rows={3}
            value={form.message}
            onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
            placeholder="Apni dikkat poori detail me likhein..."
            className="w-full rounded-xl border border-[#DFDAD0] bg-white px-3 py-2 text-sm text-[#1C1F1A] outline-none focus:border-[#166534] dark:border-[#2C372D] dark:bg-[#1E271F] dark:text-white"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2 text-xs font-bold text-white hover:bg-[#14532d] disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            {submitting ? 'Submitting...' : 'Submit Support Ticket'}
          </button>
        </div>
      </form>

      {/* Ticket Status List */}
      <div className="space-y-2.5">
        <p className="flex items-center gap-2 text-sm font-bold text-[#1C1F1A] dark:text-white">
          <Ticket className="h-4 w-4 text-[#166534] dark:text-emerald-400" />
          My Support Tickets ({tickets.length})
        </p>

        {loadingTickets ? (
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Loading tickets...</p>
        ) : tickets.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#DFDAD0] p-4 text-center text-xs text-[#6B7280] dark:border-[#2C372D] dark:text-[#9CA3AF]">
            Abhi tak koi complaint ticket nahi bana hai.
          </p>
        ) : (
          <div className="space-y-2">
            {tickets.map((tkt) => (
              <div
                key={tkt._id || tkt.ticketNumber}
                className="rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] p-3.5 dark:border-[#2C372D] dark:bg-[#141A15]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-[#166534] dark:text-emerald-400">
                      {tkt.ticketNumber}
                    </span>
                    {tkt.orderNumber && (
                      <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-[#4B5563] dark:bg-[#1E271F] dark:text-[#D1D5DB]">
                        Order: {tkt.orderNumber}
                      </span>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      TICKET_STATUS_STYLE[tkt.status] || TICKET_STATUS_STYLE.OPEN
                    }`}
                  >
                    {tkt.status || 'OPEN'}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-bold text-[#1C1F1A] dark:text-white">
                  {tkt.subject}
                </p>
                <p className="mt-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">{tkt.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
