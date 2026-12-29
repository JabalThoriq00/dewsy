// Edit file ini untuk mengubah foto profil, bio, atau daftar tautan tanpa menyentuh HTML/CSS.
window.DEWSY_CONFIG = {
  profile: {
    name: "dewsy🩰",
    monogram: "D",
    handle: "@deway",
    bio: "Halaman profil pribadi dewsy🩰. Pilih tautan di bawah untuk langsung menuju halaman terkait.",
    // Isi dengan path lokal (misal "./avatar.jpg") atau URL foto HTTPS jika ingin mengganti monogram.
    avatarUrl: "./avatar.jpg"
  },
  links: [
    {
      id: "wa-channel",
      title: "Saluran WhatsApp dewsy🩰",
      description: "Ikuti kabar dan pembaruan terbaru dari dewsy🩰",
      cta: "Buka Saluran",
      url: "https://whatsapp.com/channel/0029Vb6Cuj58F2p7svezdP24",
      domain: "whatsapp.com",
      icon: "whatsapp",
      featured: true
    },
    {
      id: "sociabuzz",
      title: "SociaBuzz Tribe",
      description: "Halaman kreator dan dukungan untuk dewsy🩰",
      cta: "Buka Halaman",
      url: "https://sociabuzz.com/deway/tribe",
      domain: "sociabuzz.com",
      icon: "heart",
      featured: false
    },
    {
      id: "isirbx",
      title: "IsiRBX",
      description: "Kunjungi halaman situs IsiRBX",
      cta: "Buka Situs",
      url: "https://isirbx.com/",
      domain: "isirbx.com",
      icon: "gamepad",
      featured: false
    }
  ]
};
