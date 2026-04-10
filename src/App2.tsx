import { useEffect, useState, type JSX, type ChangeEvent } from "react";
import supabase from "./supabase-client.ts";

interface Contact {
  id: number;
  name: string;
  email: string;
  phone: string;
  profileUrl: string;
  created_at: string;
}

type NewContact = Omit<Contact, "id" | "created_at">;

const emptyForm: NewContact = {
  name: "",
  email: "",
  phone: "",
  profileUrl: "",
};

function App2(): JSX.Element {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [form, setForm] = useState<NewContact>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async (): Promise<void> => {
    const { data, error } = await supabase.from("contacts").select("*");
    if (error) {
      console.log("Error fetching contacts:", error);
    } else {
      setContacts((data as Contact[]) || []);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const addContact = async (): Promise<void> => {
    const { data, error } = await supabase
      .from("contacts")
      .insert([form])
      .select()
      .single();

    if (error) {
      console.log("Error adding contact:", error);
    } else if (data) {
      setContacts((prev) => [...prev, data as Contact]);
      setForm(emptyForm);
    }
  };

  const startEdit = (contact: Contact): void => {
    setEditingId(contact.id);
    setForm({
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      profileUrl: contact.profileUrl,
    });
  };

  const saveEdit = async (): Promise<void> => {
    if (editingId === null) return;

    const { error } = await supabase
      .from("contacts")
      .update(form)
      .eq("id", editingId);

    if (error) {
      console.log("Error updating contact:", error);
    } else {
      setContacts((prev) =>
        prev.map((c) => (c.id === editingId ? { ...c, ...form } : c))
      );
      setEditingId(null);
      setForm(emptyForm);
    }
  };

  const cancelEdit = (): void => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteContact = async (id: number): Promise<void> => {
    const { error } = await supabase.from("contacts").delete().eq("id", id);

    if (error) {
      console.log("Error deleting contact:", error);
    } else {
      setContacts((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const fields: { name: keyof NewContact; placeholder: string }[] = [
    { name: "name", placeholder: "Name" },
    { name: "email", placeholder: "Email" },
    { name: "phone", placeholder: "Phone" },
    { name: "profileUrl", placeholder: "Profile URL" },
  ];

  return (
    <div style={{ padding: "1rem", maxWidth: "600px", margin: "0 auto" }}>
      <h1>Contacts</h1>

      {/* Form */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1.5rem" }}>
        {fields.map(({ name, placeholder }) => (
          <input
            key={name}
            name={name}
            type="text"
            placeholder={placeholder}
            value={form[name]}
            onChange={handleChange}
            style={{ padding: "0.4rem" }}
          />
        ))}

        {editingId ? (
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button onClick={saveEdit}>Save</button>
            <button onClick={cancelEdit}>Cancel</button>
          </div>
        ) : (
          <button onClick={addContact}>Add Contact</button>
        )}
      </div>

      {/* List */}
      <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {contacts.map((contact) => (
          <li
            key={contact.id}
            style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.5rem", border: "1px solid #ccc" }}
          >
            {contact.profileUrl && (
              <img
                src={contact.profileUrl}
                alt={contact.name}
                style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }}
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
            )}

            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: "bold" }}>{contact.name}</p>
              <p style={{ margin: 0, fontSize: "0.85rem" }}>{contact.email}</p>
              <p style={{ margin: 0, fontSize: "0.85rem" }}>{contact.phone}</p>
            </div>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button onClick={() => startEdit(contact)}>Edit</button>
              <button onClick={() => deleteContact(contact.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App2;