# Topluluk Platformu — AI Code Geliştirme Promptu

> Amaç: Discord benzeri fakat kendi marka kimliği olan, topluluk/sunucu mantığıyla çalışan; yazılı sohbet, sesli sohbet, ekran paylaşımı, özel odalar ve sunucu bazlı premium özellikleri olan modern bir web uygulamasını AI code aracıyla geliştirmek.

## 1. PROJEYİ NASIL ELE ALMALISIN?

Ben yazılım geliştirici değilim ve kod bilgim yok. Bu nedenle benden teknik kararlar bekleme; teknik kararları sen ver fakat her kararı kısa ve anlaşılır şekilde açıkla.

Projeyi tek seferde devasa ve kırılgan bir sistem olarak üretme. Aşamalı geliştir:

1. Önce çalışan görsel/prototip arayüz.
2. Sonra kullanıcı hesap sistemi.
3. Sonra sunucu oluşturma/katılma ve sunucu izolasyonu.
4. Sonra metin kanalları ve gerçek zamanlı mesajlaşma.
5. Sonra sesli/video iletişim.
6. Sonra ekran paylaşımı.
7. Sonra sunucu özelleştirme.
8. Sonra eğlence özellikleri.
9. Sonra premium/paket sistemi.
10. Son aşamada güvenlik, performans, mobil uyumluluk ve production hazırlığı.

Her aşamadan önce mevcut projeyi bozmayacak şekilde ilerle. Çalışan özellikleri gereksiz yere yeniden yazma.

Kod yazarken:
- Gereksiz bağımlılık ekleme.
- Bakımı zor karmaşık mimari kurma.
- Environment secret'larını frontend içine koyma.
- Şifreleri veya hassas tokenları düz metin olarak saklama.
- Her özelliğin erişim yetkisini backend tarafında da kontrol et.
- Çok kiracılı (multi-tenant) yapıyı baştan doğru kur.
- Hatalarda kullanıcıya anlaşılır hata mesajları göster.
- Loading, empty state, error state ve success state tasarla.
- Responsive tasarımı baştan düşün.

---

# 2. PROJE FİKRİ

Bu proje bir topluluk iletişim platformudur.

Kullanıcı:
- hesap oluşturabilmeli,
- giriş yapabilmeli,
- kendi topluluğu için bir sunucu oluşturabilmeli,
- sunucuya davet bağlantısı gönderebilmeli,
- isterse sunucuyu korumalı/şifreli hale getirebilmeli,
- sunucu içinde metin ve ses kanalları oluşturabilmeli,
- bu kanalları özelleştirebilmeli,
- diğer üyelerle yazılı ve sesli sohbet edebilmeli,
- video görüşmesi yapabilmeli,
- ekranını paylaşabilmeli,
- birlikte film/oyun/video izleme gibi aktiviteler gerçekleştirebilmeli.

En önemli mimari kural:

## HER SUNUCU BİRBİRİNDEN BAĞIMSIZ BİR TOPLULUK ALANI OLMALI.

Bir kullanıcı birden fazla sunucuda bulunabilir; ancak:
- bir sunucunun kanallarını başka sunucudaki kullanıcılar göremez,
- mesajlar başka sunuculardan görünmez,
- üyelikler sunucu bazında tutulur,
- roller sunucu bazında tutulur,
- izinler sunucu bazında tutulur,
- sunucu yöneticilerinin yetkileri yalnızca kendi sunucuları için geçerlidir,
- sunucuya ait medya/ses/video odaları başka sunucuya erişemez.

Bu izolasyon sadece UI seviyesinde değil, veritabanı ve backend yetkilendirmesi seviyesinde de uygulanmalıdır.

---

# 3. ÖNERİLEN TEKNOLOJİ YIĞINI

Ücretsiz başlangıç ve sonradan büyütülebilirlik önceliklidir.

Önerilen temel yapı:

- Frontend: React + Next.js + TypeScript
- Styling: Tailwind CSS
- UI: modern component tabanlı yapı
- Backend/Auth/Database: Supabase
- Database: PostgreSQL
- Realtime text/chat: Supabase Realtime veya uygun WebSocket yapısı
- Realtime audio/video/screen share: LiveKit + WebRTC
- Anti-bot: Cloudflare Turnstile
- Hosting: başlangıçta ücretsiz/hobby seviyesinde bir hosting veya Cloudflare Pages gibi uygun platform
- Git: GitHub
- Icon: Lucide Icons gibi açık kaynak bir icon sistemi
- Form validation: Zod
- State management: ihtiyaca göre minimal çözüm; gereksiz global state kullanma.

Önemli:

Ses/video için sıfırdan WebRTC altyapısı yazma. SFU tabanlı, güvenilir bir realtime medya altyapısı kullan.

Tercih:
- LiveKit
- WebRTC
- gerektiğinde TURN
- adaptif bitrate
- simulcast/SVC gibi LiveKit'in sunduğu optimizasyonlar

Geliştirme sırasında mümkün olduğunca ücretsiz/local çalışma hedeflenmeli.

Production'da gerçek kullanıcı sayısı arttığında ses/video altyapısının sunucu ve bandwidth maliyeti olacağı kabul edilmeli. Bana "sonsuz ücretsiz" gibi gerçekçi olmayan bir vaat verme.

---

# 4. KULLANICI HESAP SİSTEMİ

Kullanıcılar:

- kayıt olabilmeli
- giriş yapabilmeli
- çıkış yapabilmeli
- şifresini sıfırlayabilmeli
- profil fotoğrafı ekleyebilmeli
- kullanıcı adı belirleyebilmeli
- görünen ad belirleyebilmeli
- durum belirleyebilmeli:
  - Online
  - Boşta
  - Rahatsız Etmeyin
  - Çevrimdışı görün

İleride:
- Google login
- Apple login
- Discord login
gibi OAuth seçenekleri eklenebilecek şekilde mimariyi açık bırak.

---

# 5. SUNUCU SİSTEMİ

Ana kavramlar:

User
Server
ServerMembership
ServerRole
Invite
Category
Channel
Message
VoiceRoom
Subscription/Plan

Kullanıcı "Sunucu Oluştur" dediğinde:

- sunucu adı
- sunucu icon'u
- kısa açıklama
- isteğe bağlı tema rengi
- isteğe bağlı katılım parolası
- varsayılan kanal yapısı

oluşturulabilmeli.

Örnek varsayılan yapı:

GENERAL
- welcome
- announcements
- general-chat

VOICE
- General Voice
- Lounge

Sunucu sahibi otomatik olarak Owner rolünü almalı.

---

# 6. SUNUCU GÜVENLİĞİ

Sunucu katılımı için:

- kalıcı invite link
- süreli invite link
- kullanım limiti olan invite
- tek kullanımlık invite

desteklenmeli.

Örneğin:

https://domain.com/invite/ABC123

Opsiyonel olarak sunucu parolası olabilir.

Parolaları asla düz metin saklama.
Güvenli hash yöntemi kullan.

Invite tokenlarını tahmin edilebilir şekilde üretme.

Sunucu ID, invitation token ve permission kontrollerini backend tarafında doğrula.

---

# 7. ROL VE İZİN SİSTEMİ

Roller:

Owner
Admin
Moderator
Member
Guest

Ayrıca kullanıcıların custom role oluşturmasına izin ver.

İzinler:

- sunucuyu yönet
- kanalları yönet
- roller yönet
- mesaj sil
- kullanıcı sustur
- kullanıcı banla
- kullanıcı at
- davet oluştur
- davet yönet
- ekran paylaş
- video kullan
- ses kanalına bağlan
- mesaj yaz
- mesaj geçmişini gör
- özel kanal gör
- etkinlik oluştur

Permission sistemi server_id ile birlikte çalışmalı.

---

# 8. KANAL SİSTEMİ

Sunucu içinde iki ana kanal türü:

## Text Channel

Özellikler:
- mesaj gönder
- emoji
- GIF
- dosya yükleme
- görsel gönderme
- mesaj düzenleme
- mesaj silme
- cevapla
- mention
- reaction
- pinned messages
- unread message count

İleride:
- thread
- forum
- poll
- bot integration

## Voice Channel

Özellikler:
- sesli iletişim
- mikrofon aç/kapat
- hoparlör/ses ayarı
- kullanıcı sesini kısma
- kullanıcı susturma
- kamera aç/kapat
- ekran paylaş
- kullanıcıyı kanaldan çıkarma
- konuşan kişiyi belirginleştirme

---

# 9. KANAL ÖZELLEŞTİRME

Sunucu yöneticileri:

- kanal adı
- kanal icon
- kanal açıklaması
- kanal sırası
- kategori
- kullanıcı izinleri
- rol izinleri
- private/public
- slow mode
- maksimum kullanıcı

ayarlayabilmeli.

Örneğin:

🎮 OYUN
- # oyun-sohbet
- # takım-bul
- 🔊 Gaming Room
- 🔊 Ranked Room

🎬 FİLM
- # film-onerileri
- # film-sohbet
- 🔊 Movie Night

---

# 10. EKRAN PAYLAŞIMI

Kullanıcı:

- tüm ekran
- pencere
- browser tab

paylaşabilmeli.

Paylaşım sesini de mümkün olduğunca destekle.

Ekran paylaşımı HTTPS ortamında çalışmalı ve browser izinlerini doğru yönetmeli.

Bir kullanıcı ekran paylaşırken diğer kullanıcılar bunu gerçek zamanlı izleyebilmeli.

Aynı odada birden fazla ekran paylaşımı ihtiyacı ileride desteklenebilecek şekilde tasarla.

---

# 11. BİRLİKTE İZLEME / ETKİNLİK SİSTEMİ

İleride sunucu içinde:

## Watch Party

Özellikler:
- video alanı
- play/pause senkronizasyonu
- seek senkronizasyonu
- ortak izleme
- sohbet
- sesli sohbet

Ancak telifli içerikleri platformun kendisinin barındırması gerekmiyor.

Bunun yerine:
- kullanıcıların yasal olarak erişebildiği kaynaklarla çalışan bir "watch party" mimarisi düşün.
- Platformun kendisi film/hak sahibi içerikleri izinsiz barındırmamalı.

Ek etkinlikler:

- YouTube Watch Party
- Game Night
- Quiz
- Poll
- Karaoke
- Drawing Room
- Truth or Dare
- Mini Games
- Music Room
- Random Picker
- Team Generator
- Event Scheduler

---

# 12. EĞLENCE SİSTEMİ

Sunucu sahiplerine topluluklarını aktif tutacak özellikler sun.

Önerilen ücretsiz özellikler:

- anket
- reaction
- basit quiz
- günlük soru
- doğum günü
- etkinlik takvimi
- kullanıcı seviyeleri
- XP
- basit leaderboard
- özel badge
- özel emoji

Premium özellikler:

- gelişmiş mini oyunlar
- gelişmiş quiz sistemi
- daha fazla custom emoji
- animated emoji
- özel soundboard
- gelişmiş leaderboard
- özel profile cards
- özel etkinlik temaları
- gelişmiş XP sistemi
- otomatik hoş geldin mesajları
- gelişmiş moderation araçları
- sunucu istatistikleri

---

# 13. PARA KAZANMA MODELİ

Ana para kazanma sistemi "Server Boost / Server Premium" mantığında olabilir.

Kullanıcıdan ziyade sunucunun yükseltilmesi ön planda olsun.

Örnek:

## FREE

$0

- sınırlı kanal
- temel roller
- temel sesli sohbet
- temel ekran paylaşımı
- temel emoji
- temel etkinlikler
- sınırlı upload
- standart sunucu özelleştirme

## PLUS

Örnek fiyat: aylık 4.99 USD

- daha fazla kanal
- daha fazla rol
- daha fazla emoji
- özel sunucu teması
- daha yüksek upload limiti
- gelişmiş profil özelleştirme
- gelişmiş etkinlik araçları
- gelişmiş moderasyon

## PRO

Örnek fiyat: aylık 9.99 USD

- Plus özellikleri
- animated emoji
- özel soundboard
- gelişmiş watch party
- gelişmiş istatistik
- daha yüksek upload
- özel server banner
- özel welcome screen
- daha fazla ekran paylaşım seçeneği
- gelişmiş permission sistemi

## ULTRA

Örnek fiyat: aylık 19.99 USD

- Pro özellikleri
- daha yüksek oda limitleri
- gelişmiş medya özellikleri
- gelişmiş topluluk analitiği
- gelişmiş otomasyon
- özel server theme pack
- gelişmiş event sistemi
- özel branding seçenekleri

Fiyatları şimdilik kod içine sabitleme.
Plan sistemi veritabanında tanımlı olsun.

Daha sonra Stripe gibi bir ödeme sistemi eklenebilecek şekilde mimari tasarla.

Ödeme sistemi MVP sırasında gerçek para çekmesin.
Şimdilik "demo subscription" veya feature flag ile çalışabilir.

---

# 14. SERVER BOOST SİSTEMİ

Alternatif gelir modeli olarak:

Bir kullanıcı kendi sunucusunu boostlayabilir.

Örneğin:

Boost 1:
- +5 custom emoji

Boost 2:
- +1 ekstra voice room

Boost 3:
- +1 özel tema

Boost 5:
- +daha yüksek upload
- +özel banner

Boost 10:
- +özel animasyonlar
- +özel sunucu profili

Bu sistemi ileride monetization için kullan.

---

# 15. ANA ARAYÜZ

Tasarım Discord'u kopyalamamalı.

Ama kullanıcıların kolay alışabileceği bir bilgi mimarisi kullanılabilir.

Önerilen layout:

--------------------------------------------------
TOP BAR
logo | server name | search | notifications | profile
--------------------------------------------------
SERVER BAR
[server icons]
--------------------------------------------------
CHANNEL SIDEBAR
Categories
Text Channels
Voice Channels
--------------------------------------------------
MAIN CONTENT
active channel
messages / voice room / event
--------------------------------------------------
RIGHT PANEL
members / active users / event participants
--------------------------------------------------

Mobilde:

- server list drawer
- channel drawer
- main content
- bottom navigation

---

# 16. GÖRSEL TASARIM DİLİ

Modern, premium, genç ve teknoloji odaklı bir görsel dil kullan.

Önerilen tema:

Ana arka plan:
#0B0D12 civarı koyu grafit

İkincil:
#121621

Primary accent:
elektrik moru / violet

Secondary accent:
cyan / mint

Highlight:
soft blue

Ancak tasarım neon çöplüğüne dönüşmesin.

Cam efekti çok hafif kullanılmalı.

Border radius:
12-18px

Kartlar:
subtle border
soft shadow
minimal gradient

Animasyon:
200-300ms
çok akıcı
abartısız

Font:
Inter veya benzeri modern sans-serif.

---

# 17. ICON TASARIMI

Ana icon dili:

- yuvarlatılmış
- minimal
- 1.5-2px stroke
- geometric
- aynı stroke sistemi

Icon set:
Lucide benzeri.

Özel marka iconunda:
- iki konuşma balonu
- birbirine bağlanan iki nokta
- topluluk ağı
- orbit
- bağlantı halkası

gibi fikirleri deneyebilirsin.

Discord logosunu taklit etme.

---

# 18. MARKA / İSİM ÖNERİLERİ

Marka çok oyun odaklı değil; genel topluluk, sohbet ve arkadaşlık platformu hissi vermeli.

Öneriler:

- VYRA
- NIVO
- ROVIA
- LUMA
- VORA
- NEXA
- KORA
- MIVO
- ORVA
- NOMA
- RIVA
- ZENO
- AVRA
- VENA
- LOOMA
- VERAQ

Bunlar ilk isim fikirleridir; domain ve marka tescili ayrıca kontrol edilmelidir.

Favori yön:

### VYRA

Logo fikri:
V harfinin içinde veya çevresinde iki bağlantı noktası.

Alternatif:

### NIVO

N + network bağlantısını birleştiren geometrik logo.

Alternatif:

### LOOMA

Topluluk, ışık ve çevre hissi veren daha sıcak marka.

---

# 19. ANA SAYFA

Landing page şu bölümlerden oluşmalı:

Hero:

"Your Community. Your Space."

Alt açıklama:
"Create your own space to talk, play, watch and connect."

CTA:

Create a Server
Explore Communities

Altında:

- voice
- chat
- screen sharing
- watch parties
- custom rooms
- communities

görsel olarak göster.

Sonra:

## Build Your Space

Sunucu oluşturma ekranını tanıt.

## Talk Together

Voice/video.

## Watch Together

Watch party.

## Make It Yours

Tema, emoji, roller, kanallar.

## Grow Your Community

XP, events, roles, moderation.

## Upgrade Your Server

Premium paketler.

Footer:
- About
- Community Guidelines
- Privacy
- Terms
- Contact
- Status

---

# 20. DASHBOARD

Login sonrası:

## Sol taraf

My Servers

+ Create Server

## Orta

Welcome back, [username]

Recent servers

Recent activity

Upcoming events

## Sağ

Friends / Online

---

# 21. SERVER HOME

Server seçildiğinde:

- server icon
- server adı
- açıklama
- online count
- event count
- quick actions

Quick actions:
- Create Channel
- Invite People
- Start Event
- Create Announcement

---

# 22. MESAJ UI

Mesajlar:

Avatar
Display name
time
message

Reactions

Hover menu:
- reply
- edit
- delete
- react
- pin
- report

Unread divider oluştur.

Mention desteği:

@username

Mention edilen kullanıcı görsel olarak vurgulansın.

---

# 23. VOICE UI

Voice room açıldığında:

- participant grid/list
- speaking indicator
- mute
- deafen
- camera
- screen share
- leave

Aktif konuşan kullanıcı hafifçe öne çıkar.

Kullanıcı kartında:

avatar
username
microphone status
camera status
screen share status

---

# 24. SERVER SETTINGS

Server Settings:

General
Overview
Profile
Roles
Permissions
Channels
Invites
Moderation
Security
Notifications
Customization
Premium
Analytics

Premium alanında mevcut plan ve özellikler göster.

---

# 25. ADMIN PANEL

Platform yöneticisi için ayrı admin panel oluştur.

Admin:
- kullanıcıları görebilmeli
- sunucuları görebilmeli
- raporları görebilmeli
- abuse reportları inceleyebilmeli
- ban/suspend uygulayabilmeli
- sistem istatistiklerini görebilmeli

Platform admin yetkisini normal server admin yetkilerinden tamamen ayır.

---

# 26. MODERASYON

Olması gerekenler:

- report user
- report message
- mute
- kick
- ban
- timeout
- slow mode
- blocked words
- invite management
- audit log

Audit log:

Kim
Ne yaptı
Hangi sunucuda
Ne zaman
Hangi nesne üzerinde

---

# 27. VERİTABANI MİMARİSİ

En az şu tabloları düşün:

users
profiles
servers
server_members
server_roles
server_member_roles
channels
channel_permissions
messages
message_reactions
invites
voice_rooms
events
event_members
server_settings
notifications
reports
audit_logs
subscriptions
subscription_plans
server_entitlements

İlişkileri doğru foreign keylerle kur.

Server bağımlı tüm nesnelerde server_id kullan.

Önemli:

Row Level Security kullan.

Bir kullanıcı yalnızca üyeliğinin bulunduğu server verisini okuyabilmeli.

Server owner/admin yetkileri server_id bazında kontrol edilmeli.

Bir server_id biliniyor diye kullanıcı o server'ın verisini okuyamamalı.

---

# 28. REALTIME MESAJLAŞMA

Mesaj gönderiminde:

1. kullanıcı authenticated olmalı
2. server membership kontrol edilmeli
3. channel membership/permission kontrol edilmeli
4. mesaj oluşturulmalı
5. realtime event yayınlanmalı
6. diğer kullanıcılar mesajı anlık görmeli

Optimistic UI kullanılabilir ancak backend doğrulaması şarttır.

---

# 29. REALTIME SES/VIDEO MİMARİSİ

Bu proje için kritik nokta.

Browser → LiveKit/WebRTC → SFU → diğer kullanıcılar

P2P full mesh kullanma.

Her kullanıcı herkese doğrudan bağlantı kurmasın.

SFU kullan.

Ses/video kalitesinde:

- adaptive bitrate
- simulcast
- connection quality monitoring
- reconnect
- packet loss handling
- microphone permission handling
- camera permission handling
- network fallback
- low bandwidth mode

destekle.

Bağlantı zayıfladığında video kalitesini düşür, ses kalitesini mümkün olduğunca koru.

Öncelik:
1. audio stability
2. connection recovery
3. screen share
4. video quality

---

# 30. TURN / NETWORK SORUNLARI

Bazı kullanıcılar NAT veya firewall arkasında olabilir.

Bu nedenle uygun TURN altyapısını hesaba kat.

Canlı ortamda:

- HTTPS
- secure WebSocket
- correct WebRTC configuration
- STUN/TURN
- region-aware media deployment

kullan.

---

# 31. EKRAN PAYLAŞIMI TEKNİK HEDEF

Browser `getDisplayMedia()` üzerinden ekran yakalama mantığı kullanılabilir.

Paylaşım stream'i LiveKit üzerinden yayınlanmalı.

Kullanıcı izin vermeden ekran paylaşımı başlatılmamalı.

Screen-share durdurulduğunda karşı taraf bunu anında görmeli.

Browser tab audio mümkün olduğu kadar desteklenmeli.

---

# 32. PERFORMANS

Amaç:

- hızlı ilk yükleme
- düşük bundle size
- lazy loading
- görüntü optimizasyonu
- pagination
- infinite scroll
- message virtualization
- realtime event throttling
- debounce
- cache
- optimistic updates

binlerce mesaj tek seferde DOM'a basılmamalı.

---

# 33. GÜVENLİK

Mutlaka:

- password hashing
- auth session protection
- server-side permission checks
- RLS
- XSS koruması
- CSRF uygun koruma
- rate limiting
- invite token güvenliği
- upload validation
- MIME/type validation
- maximum file size
- abuse prevention
- bot protection
- audit logs

Uygula.

Kullanıcı tarafından gönderilen HTML'i güvenilir olarak kabul etme.

Dosya yüklemelerinde:
- gerçek MIME kontrolü
- uzantı kontrolü
- boyut kontrolü
- güvenli storage

kullan.

---

# 34. ÜCRETSİZ GELİŞTİRME STRATEJİSİ

İlk aşamada:

- Local development
- Supabase Free
- Cloudflare Turnstile Free
- GitHub
- uygun ücretsiz/hobby frontend hosting
- LiveKit'i lokal olarak veya uygun ücretsiz geliştirme imkanlarıyla test et

kullan.

Ücretsiz planların limitleri değişebileceğinden, kodu belirli bir sağlayıcının tek bir ücretlendirme modeline kilitleme.

Özellikle realtime audio/video kısmını soyut bir servis katmanı ile yaz.

Örneğin:

RealtimeMediaProvider

gibi bir abstraction kullan.

Böylece ileride:
LiveKit Cloud
veya
Self-hosted LiveKit

arasında geçiş kolay olsun.

---

# 35. DOSYA DEPOLAMA

Başlangıçta:
- küçük avatar
- server icon
- emoji
- küçük görseller

destekle.

Büyük dosya upload sistemini MVP'de sınırlı tut.

Premium planlarla:
- daha yüksek dosya limiti
- daha fazla storage
- daha fazla emoji
gibi özellikler açılabilir.

---

# 36. BİLDİRİMLER

Bildirim türleri:

- mention
- DM
- invite
- event
- server announcement
- reply
- moderation action

Ayarlar:

All
Mentions
Only direct
Mute server

---

# 37. SEARCH

Global search:

- server
- channel
- message
- user

Server içi search:

- keyword
- user
- date
- channel

MVP'de basit arama yeterli.

---

# 38. MOBILE

Site mobile-first responsive olmalı.

Mobilde:

- server navigation drawer
- channel drawer
- bottom action bar
- mobile-friendly voice controls
- ekran paylaşımının browser/platform kısıtlarını uygun şekilde ele al

Desktop deneyimi öncelikli olabilir fakat mobil arayüz bozuk olmamalı.

---

# 39. ACCESSIBILITY

- keyboard navigation
- visible focus
- contrast
- aria labels
- semantic HTML
- reduced motion desteği

gibi detayları uygula.

---

# 40. HATA VE BOŞ DURUM TASARIMI

Örnek:

No messages yet
No members online
No servers yet
No channels
You don't have permission
Connection lost
Reconnecting...
Microphone blocked
Camera blocked
Screen sharing unavailable

Mesajları teknik hata yerine kullanıcı dostu yaz.

---

# 41. ANİMASYONLAR

Hafif animasyonlar kullan:

- page transition
- modal open
- server selected
- message hover
- typing indicator
- user speaking
- connection status
- notifications

Ama her element hareket etmesin.

---

# 42. TEMA SİSTEMİ

Başlangıçta:

Dark theme

Daha sonra:
- Light
- OLED
- custom server themes

Premium için:
- custom accent color
- custom background
- custom banner
- custom server icon animation

---

# 43. MVP'DE MUTLAKA ÇALIŞANLAR

İlk gerçek MVP:

- registration/login
- create server
- join server
- invite link
- server isolation
- text channels
- realtime text chat
- voice channels
- realtime voice
- basic screen share
- server roles
- basic permissions
- server settings
- responsive UI

Bunlar gerçek çalışan özellikler olmalı.

Mockup gibi görünmesine izin verme.

---

# 44. MVP'DEN SONRA

2. aşama:

- video
- better screen sharing
- events
- watch party
- reactions
- GIF
- file upload
- notifications
- moderation
- audit logs

3. aşama:

- server premium
- boost
- animated emoji
- soundboard
- mini games
- XP
- badges
- analytics

4. aşama:

- payments
- advanced moderation
- discovery
- public communities
- mobile app
- desktop app

---

# 45. CODE QUALITY

Her yeni özellikte:

- TypeScript type safety
- reusable components
- modular structure
- server/client separation
- clear naming
- comments only where useful
- error handling
- loading states
- tests for critical server permissions

uygula.

---

# 46. TESTLER

Özellikle bunları test et:

### Authorization
- A kullanıcısı B server verisini görememeli.
- B server admini A serverını yönetememeli.
- Server ID değiştirerek veri erişimi olmamalı.

### Messaging
- üye mesaj atabilmeli
- üye olmayan mesaj atamamalı
- silme izni olmayan silememeli

### Voice
- yetkili kullanıcı bağlanabilmeli
- reconnect çalışmalı
- mute çalışmalı
- disconnect sonrası temiz kapanmalı

### Invite
- geçerli invite çalışmalı
- süresi dolan invite çalışmamalı
- kullanım limiti dolan invite çalışmamalı

### Screen sharing
- permission alınmalı
- stream başlayıp durmalı
- bağlantı koparsa state düzelmeli

---

# 47. AI CODE ARACININ ÇALIŞMA ŞEKLİ

Bana bir anda yüzlerce dosya dökme.

Her aşamada:

1. Ne yaptığını söyle.
2. Dosya yapısını kısa anlat.
3. Gerekli dosyaları oluştur.
4. Çalıştır.
5. Hata varsa düzelt.
6. Sonraki aşamaya geç.

Ben teknik değilim, bu yüzden hata aldığında:

"Kod burada bozuk" demek yerine:
- problemin ne olduğunu,
- neden olduğunu,
- neyi düzelttiğini

çok basit dille anlat.

Ayrıca benden tekrar tekrar aynı teknik bilgileri isteme.

---

# 48. SONUÇTA İSTEDİĞİM ÜRÜN

Ben yalnızca statik bir tasarım istemiyorum.

Gerçekten kullanılabilir bir topluluk platformu istiyorum.

Hedef his:

"Discord + watch party + community tools + modern premium UI"

Ama Discord'un görsel kimliğini kopyalama.

Ürün:
- hızlı
- modern
- güvenli
- sade
- premium
- genç
- topluluk odaklı

hissettirmeli.

---

# 49. İLK GÖREVİN

Projeye başlamadan önce bana:

1. önerdiğin teknoloji mimarisini,
2. neden bu teknolojileri seçtiğini,
3. klasör yapısını,
4. veritabanı tablolarını,
5. MVP geliştirme sırasını,
6. ücretsiz geliştirme/hosting stratejisini,
7. realtime voice/video mimarisini,
8. güvenlik modelini,
9. marka/UI yönünü

özetle.

Sonra doğrudan ilk çalışan MVP aşamasını üret.

İlk aşamada görsel olarak çok kaliteli bir dashboard + login/register + create server + server/channel shell oluştur.

Daha sonra gerçek backend entegrasyonuna geç.

---

# 50. TASARIM REFERANSI — GENEL HİS

Tasarım:

"premium Discord alternatifi"

gibi hissettirsin ama birebir Discord klonu gibi görünmesin.

Öne çıkan tasarım prensipleri:

- büyük boşluklar
- çok temiz grid
- güçlü tipografi
- koyu arka plan
- mor/cyan accent
- rounded card
- minimal borders
- hafif glow
- kaliteli avatarlar
- modern iconography
- yumuşak geçişler

Ana CTA butonları dikkat çekici fakat agresif olmamalı.

---

# 51. ÖNEMLİ TEKNİK NOT

Server, channel, membership, permissions ve media-room kimlikleri birbirinden doğru şekilde ayrılmalı.

Örneğin bir voice room adı sadece "general" olmamalı.

Media room için benzersiz ve tahmin edilemez bir ID/room name üret.

Media token'ları yalnızca ilgili server/channel üyeliğine izin verilmiş kullanıcılara ver.

Bir kullanıcı başka server'ın room name'ini bilse bile oraya bağlanamamalı.

---

# 52. ÜRÜNÜN İLERİDE BÜYÜTÜLEBİLMESİ

Mimari şu büyümeye uygun olsun:

10 kullanıcı
→ 100 kullanıcı
→ 1.000 kullanıcı
→ 10.000+ kullanıcı

Başlangıçta küçük ölçek için sade çözüm kullan.

Gereksiz microservice mimarisi kurma.

İhtiyaç doğduğunda ayır.

Özellikle realtime medya katmanı ile normal web uygulaması katmanını birbirinden ayır.

---

# 53. ÖNCELİK SIRASI

Öncelik:

1. Security
2. Server isolation
3. Audio stability
4. Realtime text
5. Screen sharing
6. Performance
7. UX
8. Premium features
9. Entertainment
10. Cosmetic extras

Görsel özellik uğruna güvenlik veya realtime bağlantı kalitesinden taviz verme.

---

# 54. MARKA DİLİ

Ton:
- modern
- arkadaş canlısı
- kısa
- net
- teknoloji şirketi hissi

Örnek butonlar:

Create Server
Join Server
Enter Community
Start Voice
Share Screen
Invite Friends
Create Event
Upgrade Server
Customize
Manage Community

Kaçınılması gereken:
- aşırı kurumsal dil
- çok uzun açıklamalar
- oyun sitesi gibi aşırı çocukça dil

---

# 55. SON TALİMAT

Benim kod bilgim olmadığı için UI oluştururken sadece teknik olarak çalışmasına değil, görsel kaliteye de önem ver.

Her ana ekran için gerçek ürün kalitesinde UI üret.

Özellikle:
- Login
- Register
- Dashboard
- Server
- Text Chat
- Voice Room
- Server Settings
- Create Server
- Invite
- Premium
- Event
- User Profile

ekranlarını kaliteli tasarla.

Her ekran responsive olsun.

Placeholder kullanman gerekiyorsa gerçek ürün gibi görünen örnek veriler kullan.

Ancak sahte özellikleri "çalışıyor" gibi gösterme. Gerçek olmayan özellikleri açıkça mock/demo olarak işaretle.

Bu proje uzun vadede geliştirilecek bir ürün olarak ele alınmalı.
