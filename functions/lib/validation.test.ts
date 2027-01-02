// @vitest-environment node
import { describe, expect, it } from "vitest"
import {
  parseJsonObject,
  validateAccessRequestInput,
  validateAccessVerifyInput,
  validateEmailField,
  validateParamId,
  validateStringField,
} from "./validation"

describe("parseJsonObject", () => {
  it("mengembalikan data objek ketika body JSON valid", async () => {
    const res = await parseJsonObject(
      new Request("http://localhost/", {
        method: "POST",
        body: JSON.stringify({ a: 1 }),
      })
    )
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.data).toEqual({ a: 1 })
  })

  it("mengembalikan gagal ketika body bukan JSON", async () => {
    const res = await parseJsonObject(
      new Request("http://localhost/", {
        method: "POST",
        body: "not-json",
      })
    )
    expect(res.ok).toBe(false)
    if (!res.ok) {
      expect(res.error).toBe("Permintaan tidak valid.")
      expect(res.status).toBe(400)
    }
  })

  it("mengembalikan gagal ketika body bukan objek (array)", async () => {
    const res = await parseJsonObject(
      new Request("http://localhost/", {
        method: "POST",
        body: JSON.stringify([1, 2, 3]),
      })
    )
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Permintaan tidak valid.")
  })

  it("mengembalikan gagal ketika body null", async () => {
    const res = await parseJsonObject(
      new Request("http://localhost/", {
        method: "POST",
        body: JSON.stringify(null),
      })
    )
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Permintaan tidak valid.")
  })
})

describe("validateStringField", () => {
  it("terima string yang valid", () => {
    const res = validateStringField("Budi", { label: "Nama" })
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.data).toBe("Budi")
  })

  it("memotong spasi di ujung", () => {
    const res = validateStringField("  Budi  ", { label: "Nama" })
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.data).toBe("Budi")
  })

  it("tolak ketika kosong dan required", () => {
    const res = validateStringField("", { label: "Nama", required: true })
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Nama wajib diisi.")
  })

  it("tolak ketika di bawah minLength", () => {
    const res = validateStringField("A", {
      label: "Nama",
      required: true,
      minLength: 2,
      maxLength: 120,
    })
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Nama wajib diisi (2–120 karakter).")
  })

  it("tolak ketika melebihi maxLength", () => {
    const res = validateStringField("A".repeat(121), {
      label: "Nama",
      required: true,
      minLength: 2,
      maxLength: 120,
    })
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Nama maksimal 120 karakter.")
  })

  it("terima string kosong ketika tidak required", () => {
    const res = validateStringField("", { label: "Sekolah", required: false })
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.data).toBe("")
  })

  it("tolak nilai non-string", () => {
    const res = validateStringField(123, { label: "Nama" })
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Nama wajib diisi.")
  })
})

describe("validateEmailField", () => {
  it("terima email yang valid", () => {
    const res = validateEmailField("Budi@Example.COM")
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.data).toBe("budi@example.com")
  })

  it("memotong spasi dan mengubah ke huruf kecil", () => {
    const res = validateEmailField("  Budi@Example.COM  ")
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.data).toBe("budi@example.com")
  })

  it("tolak email kosong", () => {
    const res = validateEmailField("")
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Email tidak valid.")
  })

  it("tolak email tanpa domain", () => {
    const res = validateEmailField("budi")
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Email tidak valid.")
  })

  it("tolak email yang terlalu panjang", () => {
    const res = validateEmailField("a".repeat(201) + "@b.c")
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Email tidak valid.")
  })

  it("tolak nilai non-string", () => {
    const res = validateEmailField(null)
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Email tidak valid.")
  })
})

describe("validateParamId", () => {
  it("terima ID alfanumerik dengan garis bawah dan strip", () => {
    const res = validateParamId("abc-123_xyz")
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.data).toBe("abc-123_xyz")
  })

  it("tolak ID kosong", () => {
    const res = validateParamId("")
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("ID tidak valid.")
  })

  it("tolak ID dengan karakter spesial", () => {
    const res = validateParamId("abc/123")
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("ID tidak valid.")
  })

  it("tolak ID terlalu panjang", () => {
    const res = validateParamId("a".repeat(129))
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("ID tidak valid.")
  })

  it("tolak nilai non-string", () => {
    const res = validateParamId(123)
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("ID tidak valid.")
  })

  it("pakai label custom", () => {
    const res = validateParamId("", "ID kunci")
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("ID kunci tidak valid.")
  })
})

describe("validateAccessRequestInput", () => {
  it("terima input lengkap yang valid", () => {
    const res = validateAccessRequestInput({
      name: "Budi",
      email: "budi@example.com",
      school: "SMA 1",
    })
    expect(res.ok).toBe(true)
    if (res.ok) {
      expect(res.data).toEqual({
        name: "Budi",
        email: "budi@example.com",
        school: "SMA 1",
      })
    }
  })

  it("school null acceptable", () => {
    const res = validateAccessRequestInput({
      name: "Budi",
      email: "budi@example.com",
      school: null,
    })
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.data.school).toBeNull()
  })

  it("school undefined acceptable", () => {
    const res = validateAccessRequestInput({
      name: "Budi",
      email: "budi@example.com",
    })
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.data.school).toBeNull()
  })

  it("tolak nama terlalu pendek", () => {
    const res = validateAccessRequestInput({
      name: "A",
      email: "budi@example.com",
    })
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Nama wajib diisi (2–120 karakter).")
  })

  it("tolak email tidak valid", () => {
    const res = validateAccessRequestInput({
      name: "Budi",
      email: "budi",
    })
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Email tidak valid.")
  })

  it("tolak sekolah terlalu panjang", () => {
    const res = validateAccessRequestInput({
      name: "Budi",
      email: "budi@example.com",
      school: "A".repeat(161),
    })
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Nama sekolah maksimal 160 karakter.")
  })

  it("tolak field yang hilang", () => {
    const res = validateAccessRequestInput({})
    expect(res.ok).toBe(false)
  })
})

describe("validateAccessVerifyInput", () => {
  it("terima key yang valid", () => {
    const res = validateAccessVerifyInput({ key: "TrekinAB123" })
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.data.key).toBe("trekinab123")
  })

  it("memotong spasi dan menghilangkan spasi internal serta strip", () => {
    const res = validateAccessVerifyInput({ key: " Trekin AB-123 " })
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.data.key).toBe("trekinab123")
  })

  it("tolak key kosong", () => {
    const res = validateAccessVerifyInput({ key: "" })
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Kunci tidak valid.")
  })

  it("tolak key yang hanya spasi", () => {
    const res = validateAccessVerifyInput({ key: "   " })
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Kunci tidak valid.")
  })

  it("tolak key yang hilang", () => {
    const res = validateAccessVerifyInput({})
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Kunci tidak valid.")
  })

  it("tolak key non-string", () => {
    const res = validateAccessVerifyInput({ key: 123 })
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("Kunci tidak valid.")
  })
})
