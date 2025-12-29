<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Login</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">

      <!-- Buscar usuario -->
      <ion-item>
        <ion-input
          v-model="query"
          label="RFC / CURP"
          label-placement="stacked"
          placeholder="Ingresa RFC o CURP"
        />
      </ion-item>

      <ion-button expand="block" @click="buscar" :disabled="loadingBuscar">
        {{ loadingBuscar ? "Buscando..." : "Buscar" }}
      </ion-button>

      <ion-card v-if="user">
        <ion-card-header>
          <ion-card-title>{{ user.nombreCompleto }}</ion-card-title>
          <ion-card-subtitle>No. empleado: {{ user.no_empleado }}</ion-card-subtitle>
        </ion-card-header>
        <ion-card-content>
          <p><b>CURP:</b> {{ user.curp }}</p>
          <p><b>RFC:</b> {{ user.rfc }}</p>

          <img
            v-if="user.fotos"
            :src="user.fotos"
            alt="Foto servidor"
            style="width: 100%; border-radius: 12px; margin-top: 12px; display: none;"
          />

          <ion-button expand="block" style="margin-top: 12px" @click="iniciarCamara" :disabled="camaraActiva">
            Activar cámara
          </ion-button>

          <div v-show="camaraActiva" style="margin-top: 12px;">
            <video ref="videoRef" playsinline autoplay muted style="width:100%; border-radius:12px; background:#000;"></video>

            <ion-button expand="block" @click="capturarYComparar" :disabled="loadingCompare">
              {{ loadingCompare ? "Comparando..." : "Capturar y comparar" }}
            </ion-button>

            <ion-button expand="block" color="medium" @click="detenerCamara">
              Apagar cámara
            </ion-button>
          </div>

          <ion-card v-if="resultado">
            <ion-card-header>
              <ion-card-title>Resultado</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <pre style="white-space:pre-wrap">{{ resultado }}</pre>
              <p v-if="score != null"><b>Score:</b> {{ score }}</p>
              <p v-if="passed != null">
                <b>Estatus:</b>
                <span :style="{color: passed ? 'lime' : 'salmon'}">
                  {{ passed ? 'APROBADO' : 'RECHAZADO' }}
                </span>
              </p>
            </ion-card-content>
          </ion-card>

          <ion-text color="danger" v-if="error">
            <p style="margin-top: 12px;">{{ error }}</p>
          </ion-text>
        </ion-card-content>
      </ion-card>

    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, onBeforeUnmount } from "vue";
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonItem, IonInput, IonButton, IonCard, IonCardHeader,
  IonCardTitle, IonCardSubtitle, IonCardContent, IonText
} from "@ionic/vue";

import { searchUser, biometricoLogin } from "@/services/api";
import { similarity } from "@/services/luxand";
import { urlToBlob, captureVideoFrameToBlob, stopStream } from "@/services/media";
import { useRouter } from "vue-router";

const router = useRouter();

const query = ref("");
const loadingBuscar = ref(false);
const loadingCompare = ref(false);

const user = ref(null);
const error = ref(null);

const videoRef = ref(null);
let stream = null;
const camaraActiva = ref(false);

const resultado = ref(null);
const score = ref(null);
const passed = ref(null);

// Ajusta tu umbral (depende de tu regla)
const THRESHOLD = 0.75;

async function buscar() {
  loadingBuscar.value = true;
  error.value = null;
  user.value = null;
  resultado.value = null;
  score.value = null;
  passed.value = null;

  try {
    const data = await searchUser(query.value);
    const u = data.data?.[0];
    if (!u) throw new Error("No se encontró usuario.");
    user.value = u;
  } catch (e) {
    error.value = e.message;
  } finally {
    loadingBuscar.value = false;
  }
}

async function iniciarCamara() {
  error.value = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false
    });

    videoRef.value.srcObject = stream;
    await videoRef.value.play();
    camaraActiva.value = true;
  } catch (e) {
    error.value = "No se pudo acceder a la cámara: " + e.message;
  }
}

function detenerCamara() {
  stopStream(stream);
  stream = null;
  camaraActiva.value = false;
}

async function capturarYComparar() {
  if (!user.value?.fotos) {
    error.value = "El usuario no trae foto para comparar.";
    return;
  }
  if (!camaraActiva.value) {
    error.value = "Activa la cámara primero.";
    return;
  }

  loadingCompare.value = true;
  error.value = null;
  resultado.value = null;
  score.value = null;
  passed.value = null;

  try {
    // 1) Foto del servidor -> Blob
    const face1 = await urlToBlob(user.value.fotos);

    // 2) Captura desde cámara -> Blob
    const face2 = await captureVideoFrameToBlob(videoRef.value);

    if (!face1 || !face2) throw new Error("No pude generar blobs de imágenes.");

    // 3) Luxand similarity
    const data = await similarity(face1, face2);
    resultado.value = data;

    const s = data?.similarity ?? data?.score ?? data?.value ?? null;
    score.value = s;

    if (typeof s !== "number") throw new Error("Luxand no devolvió un score numérico.");

    passed.value = s >= THRESHOLD;

    // ✅ 4) Si es APROBADO -> POST biometrico_login
    if (passed.value === true) {
      const loginResp = await biometricoLogin(user.value.id, true);
      localStorage.setItem("token", loginResp.token);
      localStorage.setItem("user_id", loginResp.usuario.id);

      router.replace("/tabs/tab1");
      
      console.log("biometrico_login OK:", loginResp);

      // Si tu backend regresa JWT como "token"
      if (loginResp?.token) {
        localStorage.setItem("token", loginResp.token);
      }

      // aquí ya puedes navegar a otra pantalla si quieres
      // router.push("/tabs/tab2");
    } else {
      // (Opcional) notificar intento fallido al backend
      await biometricoLogin(user.value.id, false).catch(() => {});
    }

  } catch (e) {
    error.value = e.message;
  } finally {
    loadingCompare.value = false;
  }
}


onBeforeUnmount(() => {
  detenerCamara();
});
</script>
