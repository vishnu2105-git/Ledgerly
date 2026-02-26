import { useState } from "react";

function AddExpense({ onAdd }) {
  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: ""
  });

  const submit = (e) => {
    e.preventDefault();

    if (!form.title || !form.amount) return;

    onAdd({
      ...form,
      amount: Number(form.amount)
    });

    setForm({ title: "", amount: "", category: "" });
  };

  return (
    <form onSubmit={submit} style={{ marginBottom: "20px" }}>
      <input
        placeholder="Title"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />

      <input
        placeholder="Amount"
        type="number"
        value={form.amount}
        onChange={(e) => setForm({ ...form, amount: e.target.value })}
      />

      <input
        placeholder="Category"
        value={form.category}
        onChange={(e) => setForm({ ...form, category: e.target.value })}
      />

      <button type="submit">Add Expense</button>
    </form>
  );
}

export default AddExpense;