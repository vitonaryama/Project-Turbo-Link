import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  packageApi,
  subscriptionApi,
  billApi,
  paymentApi,
  ticketApi,
} from "../../services/api";
import {
  formatRupiah,
  formatDate,
  statusColor,
  getError,
} from "../../utils/helpers";
import {
  PageHeader,
  Table,
  Badge,
  Spinner,
  EmptyState,
  Modal,
  FormField,
} from "../../components/common/UI";
import toast from "react-hot-toast";
import {
  Wifi,
  CreditCard,
  Ticket,
  CheckCircle,
  Plus,
  Loader2,
} from "lucide-react";
import axios from "axios";

// ── Customer Dashboard ───────────────────────────────────────────────────────
export function CustomerDashboard() {
  const { user } = useAuth();
  const [subs, setSubs] = useState([]);
  const [bills, setBills] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customerId, setCustomerId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("turbolink_token");
        const cRes = await axios.get(`/api/customers/user/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const cid = cRes.data.data?.id || cRes.data?.id;
        setCustomerId(cid);

        const [s, t] = await Promise.all([
          axios.get(`/api/subscriptions/customer/${cid}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`/api/tickets/customer/${cid}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        const subsData = s.data.data || [];
        setSubs(subsData);
        setTickets(t.data.data || []);

        // Fetch semua bills untuk menghitung tagihan unpaid
        const allBills = [];
        for (const sub of subsData) {
          const bRes = await axios.get(`/api/bills/subscription/${sub.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          allBills.push(...(bRes.data.data || []));
        }
        setBills(allBills);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) load();
  }, [user]);

  if (loading)
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );

  // Langganan aktif = status active (subscription sudah aktif setelah lunas)
  const activeSubs = subs.filter((s) => s.status === "active").length;
  // Tagihan belum bayar = bill status unpaid
  const unpaidBills = bills.filter((b) => b.status === "unpaid").length;
  const openTickets = tickets.filter((t) =>
    ["OPEN", "IN_PROGRESS", "ASSIGNED"].includes(t.status),
  ).length;

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-xl font-bold text-slate-800">
          Halo, {user?.name}! 👋
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Selamat datang di Portal Pelanggan TurboLink
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon: Wifi,
            label: "Langganan Aktif",
            value: activeSubs,
            color: "bg-primary-500",
          },
          {
            icon: CreditCard,
            label: "Tagihan Belum Bayar",
            value: unpaidBills,
            color: "bg-yellow-500",
          },
          {
            icon: Ticket,
            label: "Tiket Aktif",
            value: openTickets,
            color: "bg-violet-500",
          },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{s.label}</p>
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}
              >
                <s.icon className="w-4 h-4 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-slate-800">{s.value}</p>
          </div>
        ))}
      </div>
      {subs.length > 0 && (
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Langganan Saya</h3>
          <div className="space-y-3">
            {subs
              .filter((s) => s.status !== "cancelled")
              .map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-4 p-3 rounded-xl bg-slate-50"
              >
                <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                  <Wifi className="w-5 h-5 text-primary-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-800">
                    {s.packageEntity?.name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {s.packageEntity?.speed} ·{" "}
                    {formatRupiah(s.packageEntity?.price)}/bulan
                  </p>
                </div>
                {s.status === "pending" ? (
                  <Badge label="Menunggu Pembayaran" className={statusColor["pending"]} />
                ) : (
                  <Badge label={s.status} className={statusColor[s.status]} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Customer Packages ────────────────────────────────────────────────────────
export function CustomerPackagesPage() {
  const { user } = useAuth();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customerId, setCustomerId] = useState(null);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("turbolink_token");
        const pkgRes = await axios.get("/api/packages", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const allPkg = pkgRes.data.data || pkgRes.data || [];
        setPackages(
          Array.isArray(allPkg)
            ? allPkg.filter((p) => p.status === "active")
            : [],
        );

        try {
          const cRes = await axios.get(
            `/api/customers/user/${parseInt(user.id)}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          const cData = cRes.data.data || cRes.data;
          setCustomerId(cData?.id);
          setForm({
            name: user.name || "",
            phone: cData?.phone || "",
            address: cData?.address || "",
          });
        } catch (_) {}
      } catch (err) {
        toast.error("Gagal memuat paket");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!customerId)
      return toast.error("Data pelanggan tidak ditemukan. Hubungi admin.");
    setSubscribing(true);
    try {
      const token = localStorage.getItem("turbolink_token");

      await axios.put(
        `/api/customers/${customerId}`,
        { phone: form.phone, address: form.address },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      await axios.post(
        "/api/subscriptions",
        { customerId, packageId: selectedPkg.id },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      toast.success(
        `Berhasil berlangganan ${selectedPkg.name}! Tagihan sudah dibuat.`,
      );
      setModal(false);
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setSubscribing(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );

  return (
    <div className="space-y-6 fade-in">
      <PageHeader
        title="Paket Internet"
        subtitle="Pilih paket yang sesuai kebutuhan Anda"
      />
      {packages.length === 0 && (
        <div className="card p-10 text-center">
          <Wifi className="w-10 h-10 mx-auto mb-3 text-slate-300" />
          <p className="font-medium text-slate-600">Belum ada paket tersedia</p>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {packages.map((pkg, idx) => (
          <div
            key={pkg.id}
            className={`card p-6 flex flex-col gap-4 hover:shadow-card-hover transition-all ${idx === 1 ? "ring-2 ring-primary-500 relative" : ""}`}
          >
            {idx === 1 && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                POPULER
              </div>
            )}
            <div className="w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center">
              <Wifi className="w-6 h-6 text-primary-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">{pkg.name}</h3>
              <p className="text-3xl font-extrabold text-primary-600 mt-1">
                {formatRupiah(pkg.price)}
                <span className="text-sm font-normal text-slate-400">
                  /bulan
                </span>
              </p>
            </div>
            <ul className="space-y-2 flex-1">
              <li className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-emerald-500" /> Kecepatan{" "}
                {pkg.speed}
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-emerald-500" />{" "}
                {pkg.description}
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-emerald-500" /> Support
                24/7
              </li>
            </ul>
            <button
              onClick={() => {
                setSelectedPkg(pkg);
                setModal(true);
              }}
              className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all
                ${idx === 1 ? "bg-primary-600 text-white hover:bg-primary-700" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
            >
              Pilih Paket
            </button>
          </div>
        ))}
      </div>

      {/* Modal Form Pendaftaran */}
      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Daftar Pemasangan Internet"
        size="md"
      >
        {selectedPkg && (
          <form onSubmit={handleSubscribe} className="space-y-4">
            <div className="p-4 rounded-xl bg-primary-50 border border-primary-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                  <Wifi className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">{selectedPkg.name}</p>
                  <p className="text-sm text-primary-600 font-semibold">
                    {formatRupiah(selectedPkg.price)}/bulan ·{" "}
                    {selectedPkg.speed}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-500">
              Lengkapi data berikut untuk proses pemasangan:
            </p>

            <FormField label="Nama Lengkap">
              <input
                className="input"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Nama lengkap sesuai KTP"
              />
            </FormField>

            <FormField label="Nomor Telepon">
              <input
                className="input"
                required
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="08xxxxxxxxxx"
              />
            </FormField>

            <FormField label="Alamat Pemasangan">
              <textarea
                className="input resize-none"
                rows={3}
                required
                value={form.address}
                onChange={(e) =>
                  setForm((p) => ({ ...p, address: e.target.value }))
                }
                placeholder="Alamat lengkap tempat pemasangan WiFi..."
              />
            </FormField>

            <div className="p-3 rounded-xl bg-yellow-50 border border-yellow-100">
              <p className="text-xs text-yellow-700">
                ⚠️ Setelah mendaftar, teknisi akan menghubungi Anda untuk
                penjadwalan pemasangan. Tagihan pertama sebesar{" "}
                <strong>{formatRupiah(selectedPkg.price)}</strong> akan muncul
                di menu Tagihan Saya.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setModal(false)}
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={subscribing}
                className="btn-primary"
              >
                {subscribing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : null}
                {subscribing ? "Memproses..." : "Daftar Sekarang"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

// ── Customer Bills ───────────────────────────────────────────────────────────
export function CustomerBillsPage() {
  const { user } = useAuth();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payModal, setPayModal] = useState({ open: false, bill: null });
  const [method, setMethod] = useState("Bank Transfer");
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(null); // billId yang sedang di-cancel
  const [confirmCancelModal, setConfirmCancelModal] = useState({ open: false, bill: null });

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("turbolink_token");
        const cRes = await axios.get(
          `/api/customers/user/${parseInt(user.id)}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const cid = cRes.data.data?.id || cRes.data?.id;
        const sRes = await axios.get(`/api/subscriptions/customer/${cid}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const subs = sRes.data.data || [];
        const billPromises = subs.map((s) =>
          axios.get(`/api/bills/subscription/${s.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          })
        );
        const billResponses = await Promise.all(billPromises);
        const allBills = billResponses.flatMap(res => res.data.data || []);
        setBills(allBills);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) load();
  }, [user]);

  const handlePay = async () => {
    setPaying(true);
    try {
      const token = localStorage.getItem("turbolink_token");
      await axios.post(
        "/api/payments",
        { billId: payModal.bill.id, paymentMethod: method },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      toast.success("Pembayaran berhasil!");
      setPayModal({ open: false });
      setBills((prev) =>
        prev.map((b) =>
          b.id === payModal.bill.id ? { ...b, status: "paid" } : b,
        ),
      );
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setPaying(false);
    }
  };

  const handleCancel = async () => {
    const bill = confirmCancelModal.bill;
    if (!bill) return;
    setCancelling(bill.id);
    setConfirmCancelModal({ open: false, bill: null });
    try {
      const token = localStorage.getItem("turbolink_token");
      // Cancel subscription (sekaligus cancel semua bill unpaid-nya via backend)
      await axios.post(
        `/api/subscriptions/${bill.subscription?.id}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      toast.success("Langganan berhasil dibatalkan.");
      // Refresh daftar bills
      const cRes = await axios.get(
        `/api/customers/user/${parseInt(user.id)}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const cid = cRes.data.data?.id || cRes.data?.id;
      const sRes = await axios.get(`/api/subscriptions/customer/${cid}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const subs = sRes.data.data || [];
      const billPromises = subs.map((s) =>
        axios.get(`/api/bills/subscription/${s.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
      );
      const billResponses = await Promise.all(billPromises);
      const allBills = billResponses.flatMap(res => res.data.data || []);
      setBills(allBills);
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setCancelling(null);
    }
  };

  return (
    <div className="space-y-6 fade-in">
      <PageHeader
        title="Tagihan Saya"
        subtitle="Riwayat dan pembayaran tagihan"
      />
      <div className="card">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : (
          <Table
            headers={["Paket", "Nominal", "Jatuh Tempo", "Status", "Aksi"]}
            empty={
              !bills.length && (
                <EmptyState icon={CreditCard} title="Tidak ada tagihan" />
              )
            }
          >
            {bills.map((b) => (
              <tr key={b.id} className="hover:bg-slate-50/50">
                <td className="table-td font-medium text-sm">
                  {b.subscription?.packageEntity?.name || "-"}
                </td>
                <td className="table-td font-semibold text-emerald-600">
                  {formatRupiah(b.amount)}
                </td>
                <td className="table-td text-sm">{formatDate(b.dueDate)}</td>
                <td className="table-td">
                  <Badge label={b.status} className={statusColor[b.status]} />
                </td>
                <td className="table-td">
                  {b.status === "unpaid" ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setPayModal({ open: true, bill: b });
                          setMethod("Bank Transfer");
                        }}
                        className="btn-primary text-xs py-1 px-3"
                      >
                        Bayar
                      </button>
                      <button
                        onClick={() => setConfirmCancelModal({ open: true, bill: b })}
                        disabled={cancelling === b.id}
                        className="text-xs py-1 px-3 rounded-lg font-semibold border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 transition-all disabled:opacity-50"
                      >
                        {cancelling === b.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : "Batalkan"}
                      </button>
                    </div>
                  ) : b.status === "paid" ? (
                    <span className="text-xs text-slate-300">Lunas</span>
                  ) : (
                    <span className="text-xs text-slate-400">Dibatalkan</span>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>
      <Modal
        open={confirmCancelModal.open}
        onClose={() => setConfirmCancelModal({ open: false, bill: null })}
        title="Batalkan Langganan?"
        size="sm"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-red-50 border border-red-100">
            <p className="text-sm text-red-700">
              Anda akan membatalkan langganan{" "}
              <strong>{confirmCancelModal.bill?.subscription?.packageEntity?.name}</strong>.
              Tagihan ini tidak perlu dibayar dan paket akan dihapus.
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              className="btn-secondary"
              onClick={() => setConfirmCancelModal({ open: false, bill: null })}
            >
              Tidak
            </button>
            <button
              onClick={handleCancel}
              className="py-2 px-4 rounded-xl font-semibold text-sm bg-red-600 text-white hover:bg-red-700 transition-all"
            >
              Ya, Batalkan
            </button>
          </div>
        </div>
      </Modal>
      <Modal
        open={payModal.open}
        onClose={() => setPayModal({ open: false })}
        title="Konfirmasi Pembayaran"
        size="sm"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Total</span>
              <span className="font-bold text-emerald-600">
                {formatRupiah(payModal.bill?.amount)}
              </span>
            </div>
          </div>
          <FormField label="Metode Pembayaran">
            <select
              className="input"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
            >
              <option>Bank Transfer</option>
              <option>QRIS</option>
              <option>GoPay</option>
              <option>OVO</option>
              <option>Tunai</option>
            </select>
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button
              className="btn-secondary"
              onClick={() => setPayModal({ open: false })}
            >
              Batal
            </button>
            <button
              disabled={paying}
              onClick={handlePay}
              className="btn-primary"
            >
              {paying ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {paying ? "Memproses..." : "Bayar Sekarang"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ── Customer Tickets ─────────────────────────────────────────────────────────
export function CustomerTicketsPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customerId, setCustomerId] = useState(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "LOW",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("turbolink_token");
        const cRes = await axios.get(
          `/api/customers/user/${parseInt(user.id)}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const cid = cRes.data.data?.id || cRes.data?.id;
        setCustomerId(cid);
        const tRes = await axios.get(`/api/tickets/customer/${cid}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTickets(tRes.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) load();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem("turbolink_token");
      await axios.post(
        "/api/tickets",
        { ...form, customerId },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      toast.success("Tiket berhasil dibuat");
      setModal(false);
      setForm({ title: "", description: "", priority: "LOW" });
      const tRes = await axios.get(`/api/tickets/customer/${customerId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTickets(tRes.data.data || []);
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 fade-in">
      <PageHeader
        title="Tiket Gangguan"
        subtitle="Laporkan masalah internet Anda"
        action={
          <button className="btn-primary" onClick={() => setModal(true)}>
            <Plus className="w-4 h-4" /> Buat Tiket
          </button>
        }
      />
      <div className="card">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : (
          <Table
            headers={["Judul", "Prioritas", "Status", "Teknisi", "Tanggal"]}
            empty={
              !tickets.length && (
                <EmptyState icon={Ticket} title="Tidak ada tiket" />
              )
            }
          >
            {tickets.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50/50">
                <td className="table-td">
                  <p className="font-medium text-sm">{t.title}</p>
                  <p className="text-xs text-slate-400 truncate max-w-xs">
                    {t.description}
                  </p>
                </td>
                <td className="table-td">
                  <Badge
                    label={t.priority}
                    className={statusColor[t.priority]}
                  />
                </td>
                <td className="table-td">
                  <Badge label={t.status} className={statusColor[t.status]} />
                </td>
                <td className="table-td text-sm">
                  {t.technician?.user?.name || (
                    <span className="text-slate-300">Menunggu</span>
                  )}
                </td>
                <td className="table-td text-xs text-slate-400">
                  {formatDate(t.createdAt)}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>
      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Buat Tiket Gangguan"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField label="Judul Masalah">
            <input
              className="input"
              required
              value={form.title}
              onChange={(e) =>
                setForm((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="Contoh: Internet tidak bisa terhubung"
            />
          </FormField>
          <FormField label="Deskripsi">
            <textarea
              className="input resize-none"
              required
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Jelaskan masalah secara detail..."
            />
          </FormField>
          <FormField label="Prioritas">
            <select
              className="input"
              value={form.priority}
              onChange={(e) =>
                setForm((p) => ({ ...p, priority: e.target.value }))
              }
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModal(false)}
            >
              Batal
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}{" "}
              Kirim Tiket
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
