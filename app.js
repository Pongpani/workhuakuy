const { createApp, ref, computed, onMounted, onUnmounted, watch } = Vue;
const { createRouter, createWebHashHistory, useRoute, useRouter } = VueRouter;

const dataCache = {};
const fetchJSON = async (path) => {
  if (dataCache[path]) return dataCache[path];
  const res = await fetch(path);
  const json = await res.json();
  dataCache[path] = json;
  return json;
};

const getMockWeather = async () => {
  // Easily replaceable with a real OpenWeatherMap call using fetch
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ temp: 29, condition: "Sunny", icon: "☀️", humidity: 65 });
    }, 500);
  });
};

const suggestionByHour = (places, hour) => {
  if (!places.length) return [];
  let categories = [];
  if (hour >= 6 && hour < 10) categories = ["Temple", "Market"];
  else if (hour >= 10 && hour < 16) categories = ["Sculpture Park", "Cafe", "Cultural"];
  else if (hour >= 16 && hour < 19) categories = ["Viewpoint", "Riverside", "Market"];
  else categories = ["Night Market", "Walking Street", "Old Town"];
  return places
    .filter((p) => categories.includes(p.category))
    .slice(0, 4);
};

const usePlaces = () => {
  const places = ref([]);
  const load = async () => {
    places.value = await fetchJSON('data/places.json');
  };
  return { places, load };
};

const HomePage = {
  name: 'HomePage',
  setup() {
    const weather = ref(null);
    const places = ref([]);
    const picks = ref([]);

    const init = async () => {
      places.value = await fetchJSON('data/places.json');
      weather.value = await getMockWeather();
      const hour = new Date().getHours();
      picks.value = suggestionByHour(places.value, hour);
    };

    onMounted(() => {
      AOS.init();
      init();
      const hero = document.querySelector('.hero');
      hero?.addEventListener('mousemove', (e) => {
        const layers = hero.querySelectorAll('.parallax');
        layers.forEach((layer, idx) => {
          const depth = (idx + 1) * 10;
          const x = (e.clientX - window.innerWidth / 2) / depth;
          const y = (e.clientY - window.innerHeight / 2) / depth;
          layer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        });
      });
    });

    return { weather, picks, places };
  },
  template: `
    <div class="app-shell">
      <header class="navbar">
        <div class="brand">Nongkhai Ultimate Travel</div>
        <nav>
          <router-link to="/home">หน้าแรก</router-link>
          <router-link to="/map">แผนที่</router-link>
          <router-link to="/foods">อาหาร</router-link>
          <router-link to="/cafes">คาเฟ่</router-link>
          <router-link to="/festivals">เทศกาล</router-link>
        </nav>
      </header>
      <section class="hero" data-aos="fade-up">
        <div class="parallax" style="background-image:url('parallax1.jpg'); opacity:0.7"></div>
        <div class="parallax" style="background-image:url('parallax2.jpg'); mix-blend-mode:multiply; opacity:0.9"></div>
        <div class="parallax" style="background-image:url('g1.jpg'); opacity:0.6"></div>
        <div class="hero-content">
          <p class="pill">เมืองหนองคาย · เสน่ห์ริมโขง</p>
          <h1 style="margin: 6px 0 10px; font-size: 36px;">ไกด์เที่ยวสไตล์รีสอร์ตอย่างพรีเมียม</h1>
          <p class="muted" style="color:#f8f5ef;">
            สัมผัสลมโขง เดินชมวัด สวนประติมากรรม ถนนคนเดิน และคาเฟ่คัดสรรที่รายล้อมแสงเย็นสีทองของหนองคาย
          </p>
          <div class="badge-strip" style="margin: 12px 0 6px;">
            <span class="chip">เลย์เอาต์ปรับตามมือถือ</span>
            <span class="chip">สไตล์มินิมอล โทนทอง</span>
            <span class="chip">ข้อมูลออฟไลน์ พร้อมออกเดินทาง</span>
          </div>
          <div style="display:flex; gap:12px; flex-wrap:wrap; align-items:center;">
            <router-link class="btn" to="/map" style="margin-top:12px;">เปิดแผนที่สำรวจ</router-link>
            <span class="pill" style="background: rgba(255,255,255,0.18); color:#fff;">Leaflet · Vue 3</span>
          </div>
        </div>
      </section>

      <section class="section" data-aos="fade-up" data-aos-delay="60" style="margin-bottom: 24px; margin-top:-32px;">
        <div class="card glow" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px,1fr)); gap:18px; align-items:center;">
          <div>
            <p class="pill">ภาพรวมวันนี้</p>
            <h3 style="margin:6px 0 4px;">ดีไซน์รีสอร์ตที่พร้อมใช้งาน</h3>
            <p class="muted">UI ที่เรียบหรูและโฟกัสการใช้งานจริง ทั้งแผนที่ ฟิลเตอร์ และข้อมูลทิปส์ถ่ายภาพแบบครบชุด</p>
          </div>
          <div class="info-grid">
            <div class="card" style="box-shadow:none; border:1px solid rgba(198,166,103,0.25);">
              <div class="pill">UX</div>
              <h4 style="margin:4px 0;">เส้นทาง 1-วัน</h4>
              <p class="muted" style="margin:0;">เดิน-ล่อง-จิบครบ ภายในระยะ 15 นาทีรอบเมือง</p>
            </div>
            <div class="card" style="box-shadow:none; border:1px solid rgba(198,166,103,0.25);">
              <div class="pill">UI</div>
              <h4 style="margin:4px 0;">ทิศทางอบอุ่น</h4>
              <p class="muted" style="margin:0;">สีทองนุ่ม พื้นขาวครีม พร้อมเงาเบาๆ แบบรีสอร์ต</p>
            </div>
            <div class="card" style="box-shadow:none; border:1px solid rgba(198,166,103,0.25);">
              <div class="pill">เดินทาง</div>
              <h4 style="margin:4px 0;">โหมดเร็ว</h4>
              <p class="muted" style="margin:0;">ปุ่มเน้น ป้ายหมวดชัด และลิงก์แผนที่พร้อมใช้</p>
            </div>
          </div>
        </div>
      </section>

      <section class="section" data-aos="fade-up" data-aos-delay="100">
        <div class="card" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:16px; align-items:center;">
          <div>
            <h2 style="margin:0 0 6px;">สภาพอากาศวันนี้</h2>
            <p class="muted" style="margin:0 0 12px;">ข้อมูลจำลองจาก getMockWeather() สามารถเชื่อมต่อ API จริงได้ง่ายๆ</p>
            <div v-if="weather" style="display:flex; gap:16px; align-items:center;">
              <div style="font-size:40px;">{{ weather.icon }}</div>
              <div>
                <div style="font-size:28px; font-weight:700;">{{ weather.temp }}°C</div>
                <div class="muted">{{ weather.condition }} · Humidity {{ weather.humidity }}%</div>
              </div>
            </div>
            <div v-else class="muted">กำลังโหลดข้อมูลอากาศ...</div>
          </div>
          <div style="background:linear-gradient(135deg, rgba(208,191,157,0.2), rgba(198,166,103,0.12)); padding:18px; border-radius:var(--radius);">
            <h3 style="margin-top:0;">ทำไมต้องหนองคาย?</h3>
            <p class="muted">พระอาทิตย์ตกเหนือโขง ตลาดงานคราฟต์ และเงาวัดริมฟ้า รวบรวมเส้นทางเที่ยวอีสานที่สงบและสวยในสไตล์พรีเมียม วางแผนง่าย</p>
            <div class="pill-filter">
              <span class="pill">ริมน้ำช้าๆ</span>
              <span class="pill">วัฒนธรรม</span>
              <span class="pill">ดาดฟ้าชมพระอาทิตย์ตก</span>
            </div>
          </div>
        </div>
      </section>

      <section class="section" data-aos="fade-up" data-aos-delay="150">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h2 style="margin:0;">แนะนำวันนี้</h2>
          <router-link to="/map" class="muted">ดูทั้งหมดบนแผนที่ →</router-link>
        </div>
        <div class="card-grid">
          <div class="card" v-for="place in picks" :key="place.id">
            <div class="pill">{{ place.category }}</div>
            <h3 style="margin:4px 0;">{{ place.name }}</h3>
            <p class="muted">{{ place.snippet }}</p>
            <router-link class="btn" :to="`/places/${place.id}`">ดูรายละเอียด</router-link>
          </div>
        </div>
      </section>

      <footer>ออกแบบเพื่อผู้เดินทางที่รักความนิ่งงามริมโขง · Nongkhai Ultimate Travel</footer>
    </div>
  `,
};

const MapPage = {
  name: 'MapPage',
  setup() {
    const map = ref(null);
    const markers = ref([]);
    const filter = ref('All');
    const places = ref([]);
    const filtered = computed(() => {
      if (filter.value === 'All') return places.value;
      return places.value.filter((p) => p.category === filter.value);
    });

    const initMap = () => {
      map.value = L.map('map').setView([17.878, 102.743], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map.value);
    };

    const renderMarkers = () => {
      markers.value.forEach((m) => m.remove());
      markers.value = [];
      filtered.value.forEach((place) => {
        const marker = L.marker([place.lat, place.lng]).addTo(map.value);
        const popup = `<strong>${place.name}</strong><br>${place.category}<br><small>${place.snippet}</small><br><a href='#/places/${place.id}'>ดูรายละเอียด</a>`;
        marker.bindPopup(popup);
        markers.value.push(marker);
      });
    };

    const load = async () => {
      places.value = await fetchJSON('data/places.json');
      if (!map.value) initMap();
      renderMarkers();
    };

    onMounted(() => {
      AOS.init();
      load();
    });

    onUnmounted(() => {
      markers.value.forEach((m) => m.remove());
      if (map.value) map.value.remove();
    });

    watch(filter, () => {
      if (map.value) renderMarkers();
    });

    return { filter, filtered, places };
  },
  template: `
    <div class="app-shell">
      <header class="navbar">
        <div class="brand">Nongkhai Ultimate Travel</div>
        <nav>
          <router-link to="/home">หน้าแรก</router-link>
          <router-link to="/map">แผนที่</router-link>
          <router-link to="/foods">อาหาร</router-link>
          <router-link to="/cafes">คาเฟ่</router-link>
          <router-link to="/festivals">เทศกาล</router-link>
        </nav>
      </header>
      <section class="section" style="margin-top:16px;">
        <div class="card glow" style="margin-bottom:14px; display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; align-items:center;">
          <div>
            <p class="pill">Map-first UX</p>
            <h3 style="margin:6px 0 4px;">เลือกหมวดแล้วดูพินทันที</h3>
            <p class="muted" style="margin:0;">ตัวกรองและลิสต์ด้านข้างซิงค์กับแผนที่ Leaflet โดยไม่ต้องโหลดใหม่</p>
          </div>
          <div class="badge-strip">
            <span class="chip">จุดชมวิวพระอาทิตย์ตก</span>
            <span class="chip">ตลาดท้องถิ่น</span>
            <span class="chip">คาเฟ่วิวโขง</span>
          </div>
        </div>
        <div class="pill-filter">
          <button :class="{active: filter==='All'}" @click="filter='All'">ทั้งหมด</button>
          <button :class="{active: filter==='Temple'}" @click="filter='Temple'">วัด</button>
          <button :class="{active: filter==='Sculpture Park'}" @click="filter='Sculpture Park'">สวนประติมากรรม</button>
          <button :class="{active: filter==='Viewpoint'}" @click="filter='Viewpoint'">จุดชมวิว</button>
          <button :class="{active: filter==='Market'}" @click="filter='Market'">ตลาด</button>
          <button :class="{active: filter==='Night Market'}" @click="filter='Night Market'">ถนนคนเดิน</button>
          <button :class="{active: filter==='Cafe'}" @click="filter='Cafe'">คาเฟ่</button>
          <button :class="{active: filter==='Riverside'}" @click="filter='Riverside'">ริมน้ำ</button>
        </div>
        <div class="map-shell">
          <div id="map"></div>
          <div class="map-panel">
            <h3 style="margin-top:0;">สถานที่</h3>
            <div class="card" v-for="place in filtered" :key="place.id">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <div class="pill">{{ place.category }}</div>
                  <h4 style="margin:6px 0;">{{ place.name }}</h4>
                  <p class="muted" style="margin:0;">{{ place.snippet }}</p>
                </div>
                <router-link :to="`/places/${place.id}`" class="btn" style="padding:8px 12px;">เปิดดู</router-link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
};

const PlaceDetail = {
  name: 'PlaceDetail',
  setup() {
    const route = useRoute();
    const place = ref(null);
    const nearby = ref([]);
    const map = ref(null);
    const lightbox = ref(null);

    const findNearby = (all, current) => {
      return all
        .filter((p) => p.id !== current.id && (p.category === current.category || Math.abs(p.lat - current.lat) + Math.abs(p.lng - current.lng) < 0.05))
        .slice(0, 3);
    };

    const initMiniMap = () => {
      if (!place.value) return;
      if (map.value) {
        map.value.remove();
      }
      map.value = L.map('mini-map').setView([place.value.lat, place.value.lng], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map.value);
      L.marker([place.value.lat, place.value.lng]).addTo(map.value).bindPopup(place.value.name);
    };

    const load = async () => {
      const all = await fetchJSON('data/places.json');
      place.value = all.find((p) => p.id === route.params.id) || all[0];
      nearby.value = findNearby(all, place.value || {});
      setTimeout(initMiniMap, 50);
    };

    onMounted(() => {
      AOS.init();
      load();
    });

    watch(() => route.params.id, () => {
      load();
    });

    onUnmounted(() => {
      if (map.value) map.value.remove();
    });

    return { place, nearby, lightbox };
  },
  template: `
    <div class="app-shell" v-if="place">
      <header class="navbar">
        <div class="brand">Nongkhai Ultimate Travel</div>
        <nav>
          <router-link to="/home">หน้าแรก</router-link>
          <router-link to="/map">แผนที่</router-link>
          <router-link to="/foods">อาหาร</router-link>
          <router-link to="/cafes">คาเฟ่</router-link>
          <router-link to="/festivals">เทศกาล</router-link>
        </nav>
      </header>

      <div class="detail-hero" :style="{backgroundImage:`url(${place.hero_image})`, backgroundSize:'cover', backgroundPosition:'center'}">
        <div class="title">
          <div class="pill">{{ place.category }}</div>
          <h1 style="margin:8px 0 0;">{{ place.name }}</h1>
          <p class="muted" style="color:#f7f2e8;">ช่วงเวลาที่เหมาะ: {{ place.best_time }}</p>
        </div>
      </div>

      <section class="section" style="margin-top:0;">
        <div class="card">
          <h3 style="margin-top:0;">รายละเอียด</h3>
          <p class="muted">{{ place.description }}</p>
          <div class="soft-divider"></div>
          <div class="info-grid">
            <div class="card" style="box-shadow:none; border:1px solid rgba(0,0,0,0.04);">
              <div class="pill">เวลา</div>
              <p class="muted" style="margin:6px 0 0;">ช่วงที่เหมาะ: {{ place.best_time }}</p>
            </div>
            <div class="card" style="box-shadow:none; border:1px solid rgba(0,0,0,0.04);">
              <div class="pill">แผนที่</div>
              <p class="muted" style="margin:6px 0 0;">ตำแหน่ง: {{ place.location }}</p>
            </div>
            <div class="card" style="box-shadow:none; border:1px solid rgba(0,0,0,0.04);">
              <div class="pill">ถ่ายภาพ</div>
              <p class="muted" style="margin:6px 0 0;">ทริค: {{ place.photo_tips }}</p>
            </div>
          </div>
          <div class="pill-filter" style="margin-top:12px;">
            <span class="pill" v-for="tag in place.tags" :key="tag">{{ tag }}</span>
          </div>
        </div>
      </section>

      <section class="section">
        <h3 style="margin:0 0 12px;">แกลเลอรี</h3>
        <div class="gallery">
          <img v-for="img in place.gallery" :key="img" :src="img" :alt="place.name" @click="lightbox = img" style="cursor:pointer;" />
        </div>
      </section>

      <section class="section">
        <h3 style="margin:0 0 12px;">แผนที่</h3>
        <div id="mini-map"></div>
      </section>

      <section class="section">
        <h3 style="margin:0 0 12px;">ใกล้เคียงที่น่าไป</h3>
        <div class="card-grid">
          <div class="card" v-for="n in nearby" :key="n.id">
            <div class="pill">{{ n.category }}</div>
            <h4 style="margin:6px 0;">{{ n.name }}</h4>
            <p class="muted">{{ n.snippet }}</p>
            <router-link class="btn" :to="`/places/${n.id}`">ดูเลย</router-link>
          </div>
        </div>
      </section>

      <div class="lightbox" v-if="lightbox" @click="lightbox=null">
        <div class="close-btn">×</div>
        <img :src="lightbox" :alt="place.name" />
      </div>
    </div>
  `,
};

const FoodsPage = {
  name: 'FoodsPage',
  setup() {
    const foods = ref([]);
    const typeFilter = ref('All');
    const priceFilter = ref('All');

    const filteredFoods = computed(() => {
      return foods.value.filter((f) => {
        const typeOk = typeFilter.value === 'All' || f.type === typeFilter.value;
        const priceOk = priceFilter.value === 'All' || f.price_range === priceFilter.value;
        return typeOk && priceOk;
      });
    });

    onMounted(async () => {
      AOS.init();
      foods.value = await fetchJSON('data/foods.json');
    });

    return { foods, typeFilter, priceFilter, filteredFoods };
  },
  template: `
    <div class="app-shell">
      <header class="navbar">
        <div class="brand">Nongkhai Ultimate Travel</div>
        <nav>
          <router-link to="/home">หน้าแรก</router-link>
          <router-link to="/map">แผนที่</router-link>
          <router-link to="/foods">อาหาร</router-link>
          <router-link to="/cafes">คาเฟ่</router-link>
          <router-link to="/festivals">เทศกาล</router-link>
        </nav>
      </header>

      <section class="section">
        <div class="card glow" style="margin-bottom:14px;">
          <p class="pill">Taste-first UI</p>
          <h3 style="margin:6px 0 4px;">คัดเมนูต้องลอง พร้อมฟิลเตอร์ราคา</h3>
          <p class="muted" style="margin:0;">เลือกแบบเร่งด่วนได้ทั้งประเภทและช่วงราคา เหมาะสำหรับสายชิมที่อยากได้คำตอบเร็ว</p>
        </div>
        <div style="display:flex; gap:12px; flex-wrap:wrap; align-items:center; margin-bottom:12px;">
          <h2 style="margin:0;">เมนูท้องถิ่น</h2>
          <div class="pill-filter">
            <button :class="{active:typeFilter==='All'}" @click="typeFilter='All'">ทั้งหมด</button>
            <button :class="{active:typeFilter==='Street Food'}" @click="typeFilter='Street Food'">สตรีทฟู้ด</button>
            <button :class="{active:typeFilter==='Restaurant'}" @click="typeFilter='Restaurant'">ร้านอาหาร</button>
            <button :class="{active:typeFilter==='Local'}" @click="typeFilter='Local'">พื้นถิ่น</button>
          </div>
          <div class="pill-filter">
            <button :class="{active:priceFilter==='All'}" @click="priceFilter='All'">ทุกช่วงราคา</button>
            <button :class="{active:priceFilter==='฿'}" @click="priceFilter='฿'">฿</button>
            <button :class="{active:priceFilter==='฿฿'}" @click="priceFilter='฿฿'">฿฿</button>
            <button :class="{active:priceFilter==='฿฿฿'}" @click="priceFilter='฿฿฿'">฿฿฿</button>
          </div>
        </div>
        <div class="card-grid">
            <div class="card" v-for="food in filteredFoods" :key="food.name">
            <div class="pill">{{ food.type }}</div>
            <h3 style="margin:8px 0 4px;">{{ food.name }}</h3>
            <p class="muted">จานเด่น: {{ food.signature }}</p>
            <p class="muted">ราคา: {{ food.price_range }} · เวลาแนะนำ: {{ food.best_time }}</p>
          </div>
        </div>
      </section>
    </div>
  `,
};

const FestivalsPage = {
  name: 'FestivalsPage',
  setup() {
    const festivals = ref([]);
    onMounted(async () => {
      AOS.init();
      festivals.value = await fetchJSON('data/festivals.json');
    });
    return { festivals };
  },
  template: `
    <div class="app-shell">
      <header class="navbar">
        <div class="brand">Nongkhai Ultimate Travel</div>
        <nav>
          <router-link to="/home">หน้าแรก</router-link>
          <router-link to="/map">แผนที่</router-link>
          <router-link to="/foods">อาหาร</router-link>
          <router-link to="/cafes">คาเฟ่</router-link>
          <router-link to="/festivals">เทศกาล</router-link>
        </nav>
      </header>

      <section class="section">
        <div class="card glow" style="margin-bottom:14px;">
          <p class="pill">Culture Layer</p>
          <h3 style="margin:6px 0 4px;">ไทม์ไลน์เรียงเดือน ดูไฮไลต์รวดเร็ว</h3>
          <p class="muted" style="margin:0;">รวมอีเวนต์สำคัญของหนองคาย พร้อมจุดชมสวยและบรรยากาศที่ควรไปสัมผัส</p>
        </div>
        <h2 style="margin-top:0;">เทศกาลและช่วงเวลาพิเศษ</h2>
        <div class="timeline">
          <div class="card" v-for="f in festivals" :key="f.name">
            <div class="pill">{{ f.period }}</div>
            <h3 style="margin:8px 0 4px;">{{ f.name }}</h3>
            <p class="muted">{{ f.description }}</p>
            <p class="muted"><strong>ไฮไลต์:</strong> {{ f.highlights }}</p>
            <p class="muted"><strong>จุดชมสวย:</strong> {{ f.spots }}</p>
          </div>
        </div>
      </section>
    </div>
  `,
};

const CafesPage = {
  name: 'CafesPage',
  setup() {
    const cafes = ref([]);
    const tag = ref('All');

    const filteredCafes = computed(() => {
      return cafes.value.filter((c) => tag.value === 'All' || c.tags.includes(tag.value));
    });

    onMounted(async () => {
      AOS.init();
      cafes.value = await fetchJSON('data/cafes.json');
    });

    return { cafes, tag, filteredCafes };
  },
  template: `
    <div class="app-shell">
      <header class="navbar">
        <div class="brand">Nongkhai Ultimate Travel</div>
        <nav>
          <router-link to="/home">หน้าแรก</router-link>
          <router-link to="/map">แผนที่</router-link>
          <router-link to="/foods">อาหาร</router-link>
          <router-link to="/cafes">คาเฟ่</router-link>
          <router-link to="/festivals">เทศกาล</router-link>
        </nav>
      </header>

      <section class="section">
        <div class="card glow" style="margin-bottom:14px;">
          <p class="pill">Coffee & Calm</p>
          <h3 style="margin:6px 0 4px;">ฟิลเตอร์ตามบรรยากาศที่อยากได้</h3>
          <p class="muted" style="margin:0;">เลือกวิวแม่น้ำ คาเฟ่มินิมอล หรือสไตล์เมืองเก่า แล้วดูตัวเลือกที่เข้ากับทริปทันที</p>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <h2 style="margin:0;">คาเฟ่ บรรยากาศริมโขง</h2>
          <div class="pill-filter">
            <button :class="{active:tag==='All'}" @click="tag='All'">ทั้งหมด</button>
            <button :class="{active:tag==='River view'}" @click="tag='River view'">วิวแม่น้ำ</button>
            <button :class="{active:tag==='Minimal cafe'}" @click="tag='Minimal cafe'">มินิมอล</button>
            <button :class="{active:tag==='Old town style'}" @click="tag='Old town style'">สไตล์เมืองเก่า</button>
          </div>
        </div>
        <div class="card-grid" style="margin-top:18px;">
          <div class="card" v-for="cafe in filteredCafes" :key="cafe.name">
            <div class="pill">{{ cafe.view }}</div>
            <h3 style="margin:8px 0 4px;">{{ cafe.name }}</h3>
            <p class="muted">เครื่องดื่มเด่น: {{ cafe.signature }}</p>
            <p class="muted">ที่นั่ง: {{ cafe.seating }} · เรตติ้ง: {{ cafe.rating }}/5</p>
            <div class="pill-filter">
              <span class="pill" v-for="t in cafe.tags" :key="t">{{ t }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
};

const AppShell = {
  template: `<router-view></router-view>`
};

const routes = [
  { path: '/', redirect: '/home' },
  { path: '/home', component: HomePage },
  { path: '/map', component: MapPage },
  { path: '/places/:id', component: PlaceDetail },
  { path: '/foods', component: FoodsPage },
  { path: '/festivals', component: FestivalsPage },
  { path: '/cafes', component: CafesPage },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

const app = createApp(AppShell);
app.use(router);
app.mount('#app');
