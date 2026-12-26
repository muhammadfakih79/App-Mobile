import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';

// Alamat API PHP lokal sesuai IP Wi-Fi laptopmu
const API_URL = 'http://192.168.100.83/kielshopping_api/';

// Akun khusus Admin
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

const PAYMENT_OPTIONS = [
  { id: 'qris', name: 'QRIS Nasional (Instan)' },
  { id: 'va_bca', name: 'Virtual Account BCA' },
  { id: 'ewallet', name: 'E-Wallet (Dana / GoPay / OVO)' },
];

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [userRole, setUserRole] = useState('pembeli'); // 'admin' atau 'pembeli'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // State data dari MySQL
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // State tab di Panel Admin ('produk' atau 'pesanan')
  const [adminTab, setAdminTab] = useState('produk');

  // State transaksi pembeli
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [buyerNote, setBuyerNote] = useState('');
  const [addressData, setAddressData] = useState({
    fullName: '',
    phone: '',
    fullAddress: '',
  });
  const [selectedPayment, setSelectedPayment] = useState(PAYMENT_OPTIONS[0]);

  // State form Admin (Tambah Produk)
  const [namaProduk, setNamaProduk] = useState('');
  const [hargaProduk, setHargaProduk] = useState('');
  const [kategoriProduk, setKategoriProduk] = useState('');
  const [ukuranProduk, setUkuranProduk] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  // === READ PRODUK ===
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}get_produk.php`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      Alert.alert(
        'Koneksi Gagal',
        'Pastikan Apache & MySQL di XAMPP menyala dan HP terhubung ke Wi-Fi yang sama.'
      );
    } finally {
      setLoading(false);
    }
  };

  // === READ PESANAN PEMBELI (UNTUK ADMIN) ===
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}get_pesanan.php`);
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      Alert.alert('Error', 'Gagal mengambil data pesanan pembeli dari server.');
    } finally {
      setLoading(false);
    }
  };

  // === CREATE PRODUK (ADMIN) ===
  const handleTambahProduk = async () => {
    if (!namaProduk.trim() || !hargaProduk.trim()) {
      Alert.alert('Peringatan', 'Nama produk dan harga wajib diisi!');
      return;
    }

    try {
      const formBody = `nama_produk=${encodeURIComponent(
        namaProduk
      )}&harga=${encodeURIComponent(hargaProduk)}&kategori=${encodeURIComponent(
        kategoriProduk || 'Umum'
      )}&ukuran=${encodeURIComponent(ukuranProduk || 'All Size')}`;

      const response = await fetch(`${API_URL}tambah_produk.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody,
      });

      const result = await response.json();
      if (result.status === 'success') {
        Alert.alert('Berhasil', result.message);
        setNamaProduk('');
        setHargaProduk('');
        setKategoriProduk('');
        setUkuranProduk('');
        fetchProducts();
      } else {
        Alert.alert('Gagal', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal mengirim data ke server PHP.');
    }
  };

  // === DELETE PRODUK (ADMIN) ===
  const handleHapusProduk = (id, nama) => {
    Alert.alert('Konfirmasi Hapus', `Yakin ingin menghapus "${nama}"?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_URL}hapus_produk.php`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body: `id=${encodeURIComponent(id)}`,
            });

            const result = await response.json();
            if (result.status === 'success') {
              Alert.alert('Terhapus', result.message);
              fetchProducts();
            } else {
              Alert.alert('Gagal', result.message);
            }
          } catch (error) {
            Alert.alert('Error', 'Gagal menghapus data di server.');
          }
        },
      },
    ]);
  };

  // === CREATE PESANAN (PEMBELI CHECKOUT KE MYSQL) ===
  const handleKonfirmasiPesanan = async () => {
    if (
      !addressData.fullName.trim() ||
      !addressData.phone.trim() ||
      !addressData.fullAddress.trim()
    ) {
      Alert.alert(
        'Data Belum Lengkap',
        'Isi nama lengkap, nomor HP, dan alamat pengiriman!'
      );
      return;
    }

    setSubmitting(true);
    try {
      const formBody =
        `username_pembeli=${encodeURIComponent(username)}` +
        `&nama_penerima=${encodeURIComponent(addressData.fullName)}` +
        `&no_hp=${encodeURIComponent(addressData.phone)}` +
        `&alamat=${encodeURIComponent(addressData.fullAddress)}` +
        `&nama_produk=${encodeURIComponent(selectedProduct.nama_produk)}` +
        `&harga=${encodeURIComponent(selectedProduct.harga)}` +
        `&catatan=${encodeURIComponent(buyerNote || '-')}` +
        `&metode_pembayaran=${encodeURIComponent(selectedPayment.name)}`;

      const response = await fetch(`${API_URL}tambah_pesanan.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody,
      });

      const result = await response.json();
      if (result.status === 'success') {
        setCurrentScreen('receipt');
      } else {
        Alert.alert('Gagal', result.message);
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Gagal menyimpan pesanan ke database. Cek koneksi XAMPP.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // === UPDATE STATUS PEMBAYARAN (ADMIN) ===
  const handleUpdateStatusBayar = async (id, statusBaru) => {
    try {
      const response = await fetch(`${API_URL}update_status_bayar.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `id=${encodeURIComponent(id)}&status_pembayaran=${encodeURIComponent(
          statusBaru
        )}`,
      });

      const result = await response.json();
      if (result.status === 'success') {
        Alert.alert('Sukses', `Status pesanan #${id} diubah menjadi ${statusBaru}`);
        fetchOrders();
      } else {
        Alert.alert('Gagal', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal memperbarui status pembayaran.');
    }
  };

  // === LOGIKA LOGIN TERPISAH (ADMIN VS PEMBELI) ===
  const handleLogin = () => {
    const cleanUser = username.trim();
    if (!cleanUser || !password.trim()) {
      Alert.alert('Login Gagal', 'Username dan password wajib diisi.');
      return;
    }

    if (cleanUser.toLowerCase() === ADMIN_USERNAME) {
      if (password === ADMIN_PASSWORD) {
        setUserRole('admin');
        fetchProducts();
        fetchOrders();
        setCurrentScreen('admin');
      } else {
        Alert.alert('Akses Ditolak', 'Password Admin salah!');
      }
    } else {
      setUserRole('pembeli');
      fetchProducts();
      setCurrentScreen('home');
    }
  };

  const handleLogout = () => {
    setUsername('');
    setPassword('');
    setUserRole('pembeli');
    setCurrentScreen('login');
  };

  // ================= 1. LAYAR LOGIN =================
  if (currentScreen === 'login') {
    return (
      <SafeAreaView style={styles.loginContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1E3A8A" />
        <View style={styles.loginCard}>
          <Text style={styles.brandTitle}>KielShopping</Text>
          <Text style={styles.brandSubtitle}>
            Masuk sebagai Pembeli atau Admin
          </Text>

          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan username"
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin}>
            <Text style={styles.primaryBtnText}>MASUK</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ================= 2. LAYAR KATALOG PEMBELI (HOME) =================
  if (currentScreen === 'home') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#1E3A8A" />
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>KielShopping</Text>
            <Text style={styles.headerSub}>Pembeli: {username}</Text>
          </View>
          <View style={styles.headerActions}>
            {/* Tombol kembali ke Admin hanya muncul jika yang login adalah Admin */}
            {userRole === 'admin' && (
              <TouchableOpacity
                style={styles.adminBadgeBtn}
                onPress={() => setCurrentScreen('admin')}
              >
                <Text style={styles.adminBadgeText}>Panel Admin</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.logoutText}>Keluar</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>
            Katalog Produk ({products.length})
          </Text>
          <TouchableOpacity onPress={fetchProducts}>
            <Text style={styles.refreshLink}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#1E3A8A" style={{ marginTop: 40 }} />
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {products.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.productCard}
                onPress={() => {
                  setSelectedProduct(item);
                  setBuyerNote('');
                  setCurrentScreen('detail');
                }}
              >
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{item.kategori}</Text>
                </View>
                <Text style={styles.productName}>{item.nama_produk}</Text>
                <Text style={styles.productSize}>Ukuran: {item.ukuran}</Text>
                <View style={styles.cardFooter}>
                  <Text style={styles.productPrice}>{item.harga}</Text>
                  <View style={styles.buyPill}>
                    <Text style={styles.buyPillText}>Beli Sekarang</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </SafeAreaView>
    );
  }

  // ================= 3. LAYAR PANEL ADMIN (PRODUK & PESANAN) =================
  if (currentScreen === 'admin') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#1E3A8A" />
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Panel Admin</Text>
            <Text style={styles.headerSub}>Database Produk & Pembeli</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.previewBtn}
              onPress={() => setCurrentScreen('home')}
            >
              <Text style={styles.logoutText}>Katalog</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.logoutText}>Keluar</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Navigasi Tab Admin */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabItem, adminTab === 'produk' && styles.tabItemActive]}
            onPress={() => {
              setAdminTab('produk');
              fetchProducts();
            }}
          >
            <Text
              style={[
                styles.tabText,
                adminTab === 'produk' && styles.tabTextActive,
              ]}
            >
              Kelola Produk ({products.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, adminTab === 'pesanan' && styles.tabItemActive]}
            onPress={() => {
              setAdminTab('pesanan');
              fetchOrders();
            }}
          >
            <Text
              style={[
                styles.tabText,
                adminTab === 'pesanan' && styles.tabTextActive,
              ]}
            >
              Data Pembeli ({orders.length})
            </Text>
          </TouchableOpacity>
        </View>

        {adminTab === 'produk' ? (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.cardBox}>
              <Text style={styles.boxTitle}>Tambah Produk Baru</Text>

              <Text style={styles.label}>Nama Produk</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Sepatu Boots Kulit"
                value={namaProduk}
                onChangeText={setNamaProduk}
              />

              <Text style={styles.label}>Harga</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Rp 250.000"
                value={hargaProduk}
                onChangeText={setHargaProduk}
              />

              <Text style={styles.label}>Kategori</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Sepatu Pria"
                value={kategoriProduk}
                onChangeText={setKategoriProduk}
              />

              <Text style={styles.label}>Ukuran Tersedia</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: 40 - 44"
                value={ukuranProduk}
                onChangeText={setUkuranProduk}
              />

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleTambahProduk}
              >
                <Text style={styles.primaryBtnText}>SIMPAN KE TABEL PRODUK</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>
              Daftar Produk di MySQL
            </Text>

            {products.map((item) => (
              <View key={item.id} style={styles.adminItemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.adminItemName}>{item.nama_produk}</Text>
                  <Text style={styles.adminItemMeta}>
                    {item.harga} • {item.kategori} ({item.ukuran})
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleHapusProduk(item.id, item.nama_produk)}
                >
                  <Text style={styles.deleteBtnText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>Riwayat Transaksi Masuk</Text>
              <TouchableOpacity onPress={fetchOrders}>
                <Text style={styles.refreshLink}>Refresh Data</Text>
              </TouchableOpacity>
            </View>

            {orders.length === 0 ? (
              <View style={styles.cardBox}>
                <Text style={styles.detailMeta}>
                  Belum ada pesanan pembeli yang masuk ke database.
                </Text>
              </View>
            ) : (
              orders.map((order) => {
                const isPaid = order.status_pembayaran === 'Sudah Dibayar';
                return (
                  <View key={order.id} style={styles.cardBox}>
                    <View style={styles.orderHeaderRow}>
                      <Text style={styles.orderIdText}>Order #{order.id}</Text>
                      <View
                        style={[
                          styles.statusBadge,
                          isPaid ? styles.statusPaid : styles.statusUnpaid,
                        ]}
                      >
                        <Text style={styles.statusBadgeText}>
                          {order.status_pembayaran}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.orderProductTitle}>
                      {order.nama_produk} ({order.harga})
                    </Text>
                    <Text style={styles.orderDetailText}>
                      Catatan: {order.catatan}
                    </Text>

                    <View style={styles.divider} />

                    <Text style={styles.orderDetailText}>
                      <Text style={styles.boldText}>Penerima:</Text>{' '}
                      {order.nama_penerima} (Akun: {order.username_pembeli})
                    </Text>
                    <Text style={styles.orderDetailText}>
                      <Text style={styles.boldText}>No. HP:</Text> {order.no_hp}
                    </Text>
                    <Text style={styles.orderDetailText}>
                      <Text style={styles.boldText}>Alamat:</Text> {order.alamat}
                    </Text>
                    <Text style={styles.orderDetailText}>
                      <Text style={styles.boldText}>Metode TF:</Text>{' '}
                      {order.metode_pembayaran}
                    </Text>
                    <Text style={styles.orderTimeText}>
                      Waktu: {order.waktu_pesan}
                    </Text>

                    {!isPaid ? (
                      <TouchableOpacity
                        style={styles.confirmPayBtn}
                        onPress={() =>
                          handleUpdateStatusBayar(order.id, 'Sudah Dibayar')
                        }
                      >
                        <Text style={styles.primaryBtnText}>
                          KONFIRMASI SUDAH DIBAYAR
                        </Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.unpayBtn}
                        onPress={() =>
                          handleUpdateStatusBayar(order.id, 'Belum Dibayar')
                        }
                      >
                        <Text style={styles.unpayBtnText}>
                          Batalkan Status Lunas
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    );
  }

  // ================= 4. LAYAR DETAIL PRODUK =================
  if (currentScreen === 'detail' && selectedProduct) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Detail Produk</Text>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => setCurrentScreen('home')}
          >
            <Text style={styles.logoutText}>Kembali</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.cardBox}>
            <Text style={styles.categoryText}>{selectedProduct.kategori}</Text>
            <Text style={styles.detailName}>{selectedProduct.nama_produk}</Text>
            <Text style={styles.detailPrice}>{selectedProduct.harga}</Text>
            <Text style={styles.detailMeta}>
              Pilihan Ukuran: {selectedProduct.ukuran}
            </Text>

            <Text style={[styles.label, { marginTop: 16 }]}>
              Catatan Ukuran / Warna untuk Penjual
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Masukan Pilihan Anda"
              value={buyerNote}
              onChangeText={setBuyerNote}
            />

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => setCurrentScreen('checkout')}
            >
              <Text style={styles.primaryBtnText}>LANJUT KE CHECKOUT</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ================= 5. LAYAR CHECKOUT =================
  if (currentScreen === 'checkout' && selectedProduct) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Checkout Pesanan</Text>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => setCurrentScreen('detail')}
          >
            <Text style={styles.logoutText}>Kembali</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.cardBox}>
            <Text style={styles.boxTitle}>Informasi Pembeli & Pengiriman</Text>
            <TextInput
              style={styles.input}
              placeholder="Nama Lengkap Penerima"
              value={addressData.fullName}
              onChangeText={(text) =>
                setAddressData({ ...addressData, fullName: text })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="Nomor WhatsApp / HP"
              keyboardType="phone-pad"
              value={addressData.phone}
              onChangeText={(text) =>
                setAddressData({ ...addressData, phone: text })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="Alamat Lengkap"
              value={addressData.fullAddress}
              onChangeText={(text) =>
                setAddressData({ ...addressData, fullAddress: text })
              }
            />

            <Text style={[styles.boxTitle, { marginTop: 12 }]}>
              Metode Transfer / Pembayaran
            </Text>
            {PAYMENT_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.paymentOption,
                  selectedPayment.id === option.id && styles.paymentOptionActive,
                ]}
                onPress={() => setSelectedPayment(option)}
              >
                <Text
                  style={[
                    styles.paymentText,
                    selectedPayment.id === option.id && styles.paymentTextActive,
                  ]}
                >
                  {option.name}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.primaryBtn, { marginTop: 16 }]}
              onPress={handleKonfirmasiPesanan}
              disabled={submitting}
            >
              <Text style={styles.primaryBtnText}>
                {submitting ? 'MENYIMPAN KE DATABASE...' : 'KONFIRMASI PESANAN'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ================= 6. LAYAR STRUK PEMESANAN =================
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pesanan Tercatat</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.cardBox}>
          <Text style={styles.successTitle}>Pesanan Berhasil Disimpan!</Text>
          <Text style={styles.detailMeta}>
            Data pesanan telah masuk ke database penjual.
          </Text>

          <View style={styles.divider} />
          <Text style={styles.label}>Produk:</Text>
          <Text style={styles.receiptValue}>{selectedProduct?.nama_produk}</Text>

          <Text style={styles.label}>Total Bayar:</Text>
          <Text style={styles.detailPrice}>{selectedProduct?.harga}</Text>

          <Text style={styles.label}>Catatan:</Text>
          <Text style={styles.receiptValue}>{buyerNote || '-'}</Text>

          <Text style={styles.label}>Penerima & Alamat:</Text>
          <Text style={styles.receiptValue}>
            {addressData.fullName} ({addressData.phone}) - {addressData.fullAddress}
          </Text>

          <Text style={styles.label}>Metode Pembayaran:</Text>
          <Text style={styles.receiptValue}>{selectedPayment.name}</Text>

          <Text style={styles.label}>Status Pembayaran:</Text>
          <Text style={[styles.receiptValue, { color: '#DC2626', fontWeight: 'bold' }]}>
            Belum Dibayar (Menunggu Konfirmasi Admin)
          </Text>

          <TouchableOpacity
            style={[styles.primaryBtn, { marginTop: 20 }]}
            onPress={() => setCurrentScreen('home')}
          >
            <Text style={styles.primaryBtnText}>KEMBALI KE BERANDA</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  loginContainer: {
    flex: 1,
    backgroundColor: '#1E3A8A',
    justifyContent: 'center',
    padding: 20,
  },
  loginCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    elevation: 5,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E3A8A',
    textAlign: 'center',
  },
  brandSubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
  },
  header: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSub: {
    color: '#CBD5E1',
    fontSize: 13,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  adminBadgeBtn: {
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  adminBadgeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  previewBtn: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  logoutBtn: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabItemActive: {
    borderBottomWidth: 3,
    borderBottomColor: '#1E3A8A',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#1E3A8A',
    fontWeight: 'bold',
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  refreshLink: {
    color: '#1E3A8A',
    fontWeight: '600',
    fontSize: 13,
  },
  scrollContent: {
    padding: 16,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
  },
  categoryText: {
    color: '#1E40AF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  productName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  productSize: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E3A8A',
  },
  buyPill: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  buyPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    elevation: 2,
  },
  boxTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 4,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#F8FAFC',
    marginBottom: 8,
  },
  primaryBtn: {
    backgroundColor: '#1E3A8A',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  adminItemRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 1,
  },
  adminItemName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  adminItemMeta: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  deleteBtn: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  deleteBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  orderHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  orderIdText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#64748B',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusUnpaid: {
    backgroundColor: '#FEE2E2',
  },
  statusPaid: {
    backgroundColor: '#D1FAE5',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  orderProductTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E3A8A',
  },
  orderDetailText: {
    fontSize: 13,
    color: '#334155',
    marginTop: 3,
  },
  orderTimeText: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 6,
  },
  boldText: {
    fontWeight: 'bold',
    color: '#0F172A',
  },
  confirmPayBtn: {
    backgroundColor: '#10B981',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  unpayBtn: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  unpayBtnText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  detailName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 6,
  },
  detailPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginTop: 6,
  },
  detailMeta: {
    fontSize: 14,
    color: '#475569',
    marginTop: 4,
  },
  paymentOption: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  paymentOptionActive: {
    borderColor: '#1E3A8A',
    backgroundColor: '#EFF6FF',
  },
  paymentText: {
    fontSize: 14,
    color: '#334155',
  },
  paymentTextActive: {
    color: '#1E3A8A',
    fontWeight: 'bold',
  },
  successTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#10B981',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 10,
  },
  receiptValue: {
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '500',
  },
});