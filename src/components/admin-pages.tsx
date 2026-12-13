"use client";

import { useState, type FormEvent } from "react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageTitle,
} from "@/components/ui";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: "BUYER" | "SELLER" | "ADMIN";
  active: boolean;
};
const userSeed: UserRow[] = [
  {
    id: "buyer-01",
    name: "Bayu Saputra",
    email: "bayu@contoh.com",
    role: "BUYER",
    active: true,
  },
  {
    id: "buyer-02",
    name: "Sinta Wulandari",
    email: "sinta@contoh.com",
    role: "BUYER",
    active: true,
  },
  {
    id: "seller-01",
    name: "Dimas Motor Bekasi",
    email: "dimas@contoh.com",
    role: "SELLER",
    active: true,
  },
  {
    id: "admin-current",
    name: "Administrator",
    email: "admin@contoh.com",
    role: "ADMIN",
    active: true,
  },
];

export function UsersAdminPage() {
  const [users, setUsers] = useState(userSeed);
  const [notice, setNotice] = useState("");
  function update(id: string, changes: Partial<UserRow>) {
    setUsers((rows) =>
      rows.map((row) => (row.id === id ? { ...row, ...changes } : row)),
    );
    setNotice(
      "Pratinjau Fase 1. Perubahan akun hanya berlaku pada tampilan ini.",
    );
  }
  return (
    <>
      <PageTitle
        title="Kelola Pengguna"
        description="Perbarui peran Seller atau status akun pengguna."
      />
      <p className="mb-4 rounded-lg bg-brand-50 px-4 py-2 text-xs text-brand-400">
        Akun Admin yang sedang digunakan tidak dapat mengubah perannya sendiri.
        Daftar ini memakai data contoh.
      </p>
      {users.length ? (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-silver bg-white md:block">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-brand-50 text-brand-600">
                <tr>
                  <th className="p-4">Pengguna</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Peran</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-silver">
                    <td className="p-4 font-semibold text-brand-600">
                      {user.name}
                    </td>
                    <td className="p-4 text-brand-400">{user.email}</td>
                    <td className="p-4">
                      <Badge>{user.role}</Badge>
                    </td>
                    <td className="p-4">
                      <Badge tone={user.active ? "green" : "red"}>
                        {user.active ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-2">
                        {user.role === "BUYER" ? (
                          <Button
                            variant="secondary"
                            onClick={() => update(user.id, { role: "SELLER" })}
                          >
                            Jadikan Penjual
                          </Button>
                        ) : null}
                        {user.role !== "ADMIN" ? (
                          <Button
                            variant={user.active ? "danger" : "secondary"}
                            onClick={() =>
                              update(user.id, { active: !user.active })
                            }
                          >
                            {user.active ? "Nonaktifkan" : "Aktifkan"}
                          </Button>
                        ) : (
                          <span className="text-xs text-brand-400">
                            Akun Admin saat ini
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-3 md:hidden">
            {users.map((user) => (
              <Card key={user.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-brand-600">
                      {user.name}
                    </h2>
                    <p className="break-all text-sm text-brand-400">
                      {user.email}
                    </p>
                  </div>
                  <Badge>{user.role}</Badge>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge tone={user.active ? "green" : "red"}>
                    {user.active ? "Aktif" : "Nonaktif"}
                  </Badge>
                  {user.role === "BUYER" ? (
                    <Button
                      variant="secondary"
                      onClick={() => update(user.id, { role: "SELLER" })}
                    >
                      Jadikan Penjual
                    </Button>
                  ) : null}
                  {user.role !== "ADMIN" ? (
                    <Button
                      variant={user.active ? "danger" : "secondary"}
                      onClick={() => update(user.id, { active: !user.active })}
                    >
                      {user.active ? "Nonaktifkan" : "Aktifkan"}
                    </Button>
                  ) : null}
                </div>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          title="Belum ada akun pengguna."
          description="Akun yang terdaftar akan tampil di daftar ini."
        />
      )}
      {notice ? (
        <p
          role="status"
          className="mt-4 rounded-lg bg-accent-50 p-3 text-sm text-accent-800"
        >
          {notice}
        </p>
      ) : null}
    </>
  );
}

export function BrandsAdminPage() {
  const [items, setItems] = useState([
    "Toyota",
    "Honda",
    "Daihatsu",
    "Mitsubishi",
    "Suzuki",
    "Hyundai",
    "Wuling",
  ]);
  const [newName, setNewName] = useState("");
  const [edit, setEdit] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [notice, setNotice] = useState("");
  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = newName.trim();
    if (
      !normalized ||
      items.some((item) => item.toLowerCase() === normalized.toLowerCase())
    ) {
      setNotice("Merk sudah terdaftar.");
      return;
    }
    setItems((list) => [...list, normalized]);
    setNewName("");
    setNotice("Pratinjau Fase 1. Merk ditambahkan pada tampilan ini.");
  }
  function save(event: FormEvent<HTMLFormElement>, oldName: string) {
    event.preventDefault();
    const normalized = editName.trim();
    if (
      !normalized ||
      (normalized.toLowerCase() !== oldName.toLowerCase() &&
        items.some((item) => item.toLowerCase() === normalized.toLowerCase()))
    ) {
      setNotice("Merk sudah terdaftar.");
      return;
    }
    setItems((list) =>
      list.map((item) => (item === oldName ? normalized : item)),
    );
    setEdit(null);
    setNotice("Pratinjau Fase 1. Nama merk berubah pada tampilan ini.");
  }
  return (
    <>
      <PageTitle
        title="Master Merk"
        description="Tambah merk baru atau ubah nama merk yang ada."
      />
      <Card className="mb-5">
        <form
          className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"
          onSubmit={add}
        >
          <Input
            label="Nama merk baru"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            minLength={2}
            maxLength={100}
            required
            placeholder="Masukkan nama merk"
          />
          <Button type="submit">Tambah Merk</Button>
        </form>
      </Card>
      {items.length ? (
        <div className="grid gap-3">
          {items.map((item) => (
            <Card key={item} className="!p-4">
              {edit === item ? (
                <form
                  className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end"
                  onSubmit={(event) => save(event, item)}
                >
                  <Input
                    label="Ubah nama merk"
                    value={editName}
                    onChange={(event) => setEditName(event.target.value)}
                    required
                    maxLength={100}
                  />
                  <Button type="submit">Simpan</Button>
                  <Button
                    type="button"
                    variant="quiet"
                    onClick={() => setEdit(null)}
                  >
                    Batal
                  </Button>
                </form>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-brand-600">{item}</p>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setEdit(item);
                      setEditName(item);
                    }}
                  >
                    Ubah Nama
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Belum ada merk."
          description="Tambahkan merk untuk pilihan pada iklan mobil."
        />
      )}
      {notice ? (
        <p
          role="status"
          className="mt-4 rounded-lg bg-accent-50 p-3 text-sm text-accent-800"
        >
          {notice}
        </p>
      ) : null}
    </>
  );
}
