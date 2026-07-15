export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-slate-100">
      <div className="border-b bg-white px-8 py-5 shadow-sm">
        <h1 className="text-2xl font-bold">Dashboard</h1>
      </div>

      <div className="grid gap-6 p-8 md:grid-cols-4">
        <div className="rounded-xl bg-white p-6 shadow">
          <p>Total Members</p>
          <h2 className="mt-2 text-3xl font-bold">0</h2>
        </div>

        <div className="rounded-xl bg-white p-6 shadow">
          <p>Total Guests</p>
          <h2 className="mt-2 text-3xl font-bold">0</h2>
        </div>

        <div className="rounded-xl bg-white p-6 shadow">
          <p>Today's Collection</p>
          <h2 className="mt-2 text-3xl font-bold">₹0</h2>
        </div>

        <div className="rounded-xl bg-white p-6 shadow">
          <p>Monthly Collection</p>
          <h2 className="mt-2 text-3xl font-bold">₹0</h2>
        </div>
      </div>
    </div>
  );
}
