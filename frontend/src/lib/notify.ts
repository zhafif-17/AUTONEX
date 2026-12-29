export type ToastIcon = "success" | "info" | "error" | "warning";

export async function showToast(icon: ToastIcon, title: string) {
  try {
    const Swal = (await import("sweetalert2")).default;
    await Swal.fire({
      toast: true,
      position: "top-end",
      icon,
      title,
      showConfirmButton: false,
      timer: 2600,
      timerProgressBar: true,
      customClass: {
        popup: "autonex-toast",
        title: "autonex-toast-title",
        icon: "autonex-toast-icon",
      },
      didOpen: (toast) => {
        toast.addEventListener("mouseenter", Swal.stopTimer);
        toast.addEventListener("mouseleave", Swal.resumeTimer);
      },
    });
  } catch {
    // Kegagalan library notifikasi tidak boleh menggagalkan aksi utama.
  }
}
