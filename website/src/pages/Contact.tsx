import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

import { submitContact } from "../services/storefront/contactService";
import { Seo } from "../seo/Seo";

export const Contact = () => {
  const [searchParams] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [pending, setPending] = useState(false);

  /** Prefill from `/contact?order=PH-…` or `?subject=&message=` (e.g. Help with order). */
  useEffect(() => {
    const orderNo = searchParams.get("order");
    const subjectParam = searchParams.get("subject");
    const messageParam = searchParams.get("message");
    if (subjectParam) setSubject(subjectParam);
    else if (orderNo) setSubject(`Question about order ${orderNo}`);
    if (messageParam) setMessage(messageParam);
    else if (orderNo) setMessage(`Regarding order ${orderNo}:\n\n`);
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    try {
      await submitContact({ name, email, phone, subject, message });
      toast.success("Thank you — your message was sent. We'll get back to you soon.");
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setSubject("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <Seo
        title="Contact us"
        description="Reach the DeepaHerbal team for product questions, order help, or partnerships. We respond as soon as we can."
      />
      <h1 className="text-3xl font-semibold text-slate-900">Contact Us</h1>
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-slate-900">Questions? Send us an email</h2>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="support-name" className="block text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  id="support-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="support-email" className="block text-sm font-medium text-slate-700">
                  Email *
                </label>
                <input
                  id="support-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="support-phone" className="block text-sm font-medium text-slate-700">
                  Phone number
                </label>
                <input
                  id="support-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="support-subject" className="block text-sm font-medium text-slate-700">
                  Subject
                </label>
                <input
                  id="support-subject"
                  name="subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="support-message" className="block text-sm font-medium text-slate-700">
                  Message
                </label>
                <textarea
                  id="support-message"
                  name="message"
                  required
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-lg bg-emerald-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:opacity-60 sm:w-auto sm:px-8"
            >
              {pending ? "Sending..." : "Send"}
            </button>
          </form>
        </section>

        <aside className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Sandipani Healthcare Private Limited
          </h2>
          <p className="mt-1 text-sm text-slate-500">(formerly known as Rajputana Agrico)</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            <li>Plot No 1, Heavy Industrial Area, Jodhpur, Rajasthan - 342003.</li>
            <li>0291 3529700</li>
            <li>care@krishnaayurved.com</li>
          </ul>
          <p className="mt-5 text-sm text-slate-600">
            <span className="font-medium text-slate-800">Working hours:</span>
            <br />
            9:30 AM to 6:00 PM (Mon to Sat)
          </p>
        </aside>
      </div>
    </main>
  );
};
