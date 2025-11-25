
const Home = {
  template: `
  <div>
    <div class='parallax' style="background-image:url('parallax1.jpg')"></div>
    <h2>สภาพอากาศ</h2>
    <p v-if="weather">{{ weather.temp }}°C - {{ weather.desc }}</p>
    <h2>แนะนำสถานที่</h2>
    <ul><li v-for="s in suggestions">{{ s }}</li></ul>
    <h2>สถานที่ทั้งหมด</h2>
    <div class="place-card" v-for="p in places" @click="$router.push('/places/'+p.id)">
      <strong>{{ p.name }}</strong><br>{{ p.category }}
    </div>
  </div>
  `,
  data(){return{weather:null,places:[],suggestions:[]}},
  async mounted(){
    await this.loadWeather();
    const r = await fetch('places.json'); this.places = await r.json();
    this.generateSuggestion();
  },
  methods:{
    async loadWeather(){
      // Replace with real API
      this.weather = {temp:29,desc:"แดดอ่อนๆ"};
    },
    generateSuggestion(){
      const h=new Date().getHours();
      this.suggestions = h>=16?["ริมโขง","จุดชมพระอาทิตย์ตก"]:["วัดโพธิ์ชัย","ศาลาแก้วกู่"];
    }
  }
};

const MapPage = {
  template: `<div><h2>แผนที่</h2><div id='map' style='height:400px;'></div></div>`,
  data(){return{places:[]}},
  async mounted(){
    const r=await fetch('places.json'); this.places=await r.json();
    const map=L.map('map').setView([17.878,102.747],13);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(map);
    this.places.forEach(p=>{L.marker([p.lat,p.lng]).addTo(map).bindPopup(p.name)});
  }
};

const PlaceDetail = {
  template: `
  <div>
    <div class='parallax' style="background-image:url('parallax2.jpg')"></div>
    <h2>{{ place.name }}</h2>
    <p>{{ place.category }}</p>
    <div class='gallery'>
      <img v-for="g in place.gallery" :src="g">
    </div>
  </div>
  `,
  data(){return{place:{gallery:[]}}},
  async mounted(){
    const r=await fetch('/places.json'); const all=await r.json();
    this.place=all.find(x=>x.id==this.$route.params.id);
  }
};

const routes=[
  {path:'/home',component:Home},
  {path:'/map',component:MapPage},
  {path:'/places/:id',component:PlaceDetail}
];
const router=VueRouter.createRouter({
  history:VueRouter.createWebHashHistory(),
  routes
});

Vue.createApp({}).use(router).mount("#app");
