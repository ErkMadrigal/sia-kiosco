<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Biométrico</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- ✅ BOTONES -->
      <ion-button expand="block" color="primary" @click="openEntrada">
        Registrar ENTRADA
      </ion-button>

      <ion-button expand="block" color="danger" style="margin-top:12px" @click="openSalida">
        Registrar SALIDA
      </ion-button>

      <!-- =========================
           ✅ MODAL ENTRADA
      ========================== -->
      <ion-modal :is-open="isEntradaOpen" @didDismiss="closeEntrada">
        <ion-header>
          <ion-toolbar>
            <ion-title>Registro de ENTRADA</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="closeEntrada">Cerrar</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding">
          <ion-item>
            <ion-input
              v-model="textoEntrada"
              label="RFC / CURP"
              label-placement="stacked"
              placeholder="ingresa RFC o CURP"
            />
          </ion-item>

          <ion-button
            expand="block"
            style="margin-top:12px"
            @click="buscarUsuarioEntrada"
            :disabled="loadingBuscarEntrada || !textoEntrada"
          >
            {{ loadingBuscarEntrada ? "Buscando..." : "Buscar" }}
          </ion-button>

          <ion-card v-if="userEntrada">
            <ion-card-header>
              <ion-card-title>{{ userEntrada.nombreCompleto }}</ion-card-title>
              <ion-card-subtitle>No. empleado: {{ userEntrada.no_empleado }}</ion-card-subtitle>
            </ion-card-header>

            <ion-card-content>
              <p><b>CURP:</b> {{ userEntrada.curp }}</p>
              <p><b>RFC:</b> {{ userEntrada.rfc }}</p>

              <ion-button
                expand="block"
                style="margin-top:12px"
                @click="iniciarCamara"
                :disabled="camaraActiva"
              >
                Activar cámara
              </ion-button>

              <div v-show="camaraActiva" style="margin-top: 12px;">
                <video
                  ref="videoRef"
                  playsinline
                  autoplay
                  muted
                  style="width:100%; border-radius:12px; background:#000;"
                ></video>

                <ion-button
                  expand="block"
                  style="margin-top:12px"
                  @click="capturarYCompararEntrada"
                  :disabled="loadingCompareEntrada"
                >
                  {{ loadingCompareEntrada ? "Comparando..." : "Capturar y comparar" }}
                </ion-button>

                <ion-button expand="block" color="medium" @click="detenerCamara">
                  Apagar cámara
                </ion-button>
              </div>

              <ion-card v-if="resultadoEntrada">
                <ion-card-header>
                  <ion-card-title>Resultado</ion-card-title>
                </ion-card-header>
                <ion-card-content>
                  <p v-if="scoreEntrada != null"><b>Score:</b> {{ scoreEntrada }}</p>
                  <p v-if="passedEntrada != null">
                    <b>Estatus:</b>
                    <span :style="{color: passedEntrada ? 'lime' : 'salmon'}">
                      {{ passedEntrada ? 'APROBADO' : 'RECHAZADO' }}
                    </span>
                  </p>
                </ion-card-content>
              </ion-card>

              <ion-text color="danger" v-if="errorEntrada">
                <p style="margin-top: 12px;">{{ errorEntrada }}</p>
              </ion-text>
            </ion-card-content>
          </ion-card>
        </ion-content>
      </ion-modal>

      <!-- =========================
           ✅ MODAL SALIDA
      ========================== -->
      <ion-modal :is-open="isSalidaOpen" @didDismiss="closeSalida">
        <ion-header>
          <ion-toolbar>
            <ion-title>Registro de SALIDA</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="closeSalida">Cerrar</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding">
          <ion-item>
            <ion-input
              v-model="textoSalida"
              label="RFC / CURP"
              label-placement="stacked"
              placeholder="Ingresa RFC o CURP"
            />
          </ion-item>

          <ion-button
            expand="block"
            style="margin-top:12px"
            @click="buscarUsuarioSalida"
            :disabled="loadingBuscarSalida || !textoSalida"
          >
            {{ loadingBuscarSalida ? "Buscando..." : "Buscar" }}
          </ion-button>

          <ion-card v-if="userSalida">
            <ion-card-header>
              <ion-card-title>{{ userSalida.nombreCompleto }}</ion-card-title>
              <ion-card-subtitle>No. empleado: {{ userSalida.no_empleado }}</ion-card-subtitle>
            </ion-card-header>

            <ion-card-content>
              <p><b>CURP:</b> {{ userSalida.curp }}</p>
              <p><b>RFC:</b> {{ userSalida.rfc }}</p>

              <ion-button
                expand="block"
                style="margin-top:12px"
                @click="iniciarCamara"
                :disabled="camaraActiva"
              >
                Activar cámara
              </ion-button>

              <div v-show="camaraActiva" style="margin-top: 12px;">
                <video
                  ref="videoRef"
                  playsinline
                  autoplay
                  muted
                  style="width:100%; border-radius:12px; background:#000;"
                ></video>

                <ion-button
                  expand="block"
                  style="margin-top:12px"
                  @click="capturarYCompararSalida"
                  :disabled="loadingCompareSalida"
                >
                  {{ loadingCompareSalida ? "Comparando..." : "Capturar y comparar" }}
                </ion-button>

                <ion-button expand="block" color="medium" @click="detenerCamara">
                  Apagar cámara
                </ion-button>
              </div>

              <ion-card v-if="resultadoSalida">
                <ion-card-header>
                  <ion-card-title>Resultado</ion-card-title>
                </ion-card-header>
                <ion-card-content>
                  <p v-if="scoreSalida != null"><b>Score:</b> {{ scoreSalida }}</p>
                  <p v-if="passedSalida != null">
                    <b>Estatus:</b>
                    <span :style="{color: passedSalida ? 'lime' : 'salmon'}">
                      {{ passedSalida ? 'APROBADO' : 'RECHAZADO' }}
                    </span>
                  </p>
                </ion-card-content>
              </ion-card>

              <ion-text color="danger" v-if="errorSalida">
                <p style="margin-top: 12px;">{{ errorSalida }}</p>
              </ion-text>
            </ion-card-content>
          </ion-card>
        </ion-content>
      </ion-modal>

      <!-- ✅ ALERT (para errores de getEmpleadoBiometrico) -->
      <ion-alert
        :is-open="showAlert"
        header="Aviso"
        :message="alertMessage"
        :buttons="alertButtons"
        @didDismiss="showAlert = false"
      />

      <!-- ✅ LOADING (para éxito/fallo de registro) -->
      <ion-loading
        :is-open="showLoading"
        :message="loadingMessage"
        :duration="3000"
        @didDismiss="showLoading = false"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount } from "vue";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonModal,
  IonItem,
  IonInput,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonText,
  IonAlert,
  IonLoading
} from "@ionic/vue";

import { similarity } from "@/services/luxand";
import { urlToBlob, captureVideoFrameToBlob, stopStream } from "@/services/media";
import {
  getEmpleadoBiometrico,
  getEmpleadoBiometricoSalida,
  biometricoLogin,
  registroEmpleadoBiometricoEntrada,
  registroEmpleadoBiometricoSalida
} from "@/services/api";

// Ajusta umbral
const THRESHOLD = 0.75;

// -------------------- UI: Alert & Loading --------------------
const showAlert = ref(false);
const alertMessage = ref("");
const alertButtons = [{ text: "Aceptar", role: "confirm" }];

const showLoading = ref(false);
const loadingMessage = ref("");

// -------------------- Cámara --------------------
const camaraActiva = ref(false);
const videoRef = ref<HTMLVideoElement | null>(null);
let stream: MediaStream | null = null;

async function iniciarCamara() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false
    });

    if (!videoRef.value) throw new Error("No existe referencia al video.");

    videoRef.value.srcObject = stream;
    await videoRef.value.play();
    camaraActiva.value = true;
  } catch (e: any) {
    // si estás en entrada/salida, se mostrará donde corresponda
    const msg = e?.message || "No se pudo acceder a la cámara";
    errorEntrada.value = msg;
    errorSalida.value = msg;
  }
}

function detenerCamara() {
  if (stream) stopStream(stream);
  stream = null;
  camaraActiva.value = false;
}

// -------------------- Modales --------------------
const isEntradaOpen = ref(false);
const isSalidaOpen = ref(false);

const textoEntrada = ref("");
const textoSalida = ref("");

// -------------------- Estados Entrada --------------------
const loadingBuscarEntrada = ref(false);
const loadingCompareEntrada = ref(false);
const userEntrada = ref<any>(null);
const errorEntrada = ref<string | null>(null);
const resultadoEntrada = ref<any>(null);
const scoreEntrada = ref<number | null>(null);
const passedEntrada = ref<boolean | null>(null);

// -------------------- Estados Salida --------------------
const loadingBuscarSalida = ref(false);
const loadingCompareSalida = ref(false);
const userSalida = ref<any>(null);
const errorSalida = ref<string | null>(null);
const resultadoSalida = ref<any>(null);
const scoreSalida = ref<number | null>(null);
const passedSalida = ref<boolean | null>(null);

// -------------------- Helpers reset --------------------
function resetEntrada() {
  textoEntrada.value = "";
  loadingBuscarEntrada.value = false;
  loadingCompareEntrada.value = false;
  userEntrada.value = null;
  errorEntrada.value = null;
  resultadoEntrada.value = null;
  scoreEntrada.value = null;
  passedEntrada.value = null;
}

function resetSalida() {
  textoSalida.value = "";
  loadingBuscarSalida.value = false;
  loadingCompareSalida.value = false;
  userSalida.value = null;
  errorSalida.value = null;
  resultadoSalida.value = null;
  scoreSalida.value = null;
  passedSalida.value = null;
}

// -------------------- Open/Close Entrada/Salida --------------------
function openEntrada() {
  resetEntrada();
  detenerCamara();
  isEntradaOpen.value = true;
}

function closeEntrada() {
  detenerCamara();
  isEntradaOpen.value = false;
}

function openSalida() {
  resetSalida();
  detenerCamara();
  isSalidaOpen.value = true;
}

function closeSalida() {
  detenerCamara();
  isSalidaOpen.value = false;
}

// -------------------- Buscar Usuario Entrada --------------------
async function buscarUsuarioEntrada() {
  loadingBuscarEntrada.value = true;
  errorEntrada.value = null;
  userEntrada.value = null;

  try {
    const resp = await getEmpleadoBiometrico(textoEntrada.value.trim());

    if (resp?.status === "error") {
      alertMessage.value = resp?.message || "No se pudo obtener el empleado";
      showAlert.value = true;
      return;
    }

    const u = resp?.data?.[0];
    if (!u) {
      alertMessage.value = "No se encontró información del empleado";
      showAlert.value = true;
      return;
    }

    userEntrada.value = u;
  } catch (e: any) {
    alertMessage.value = e?.message || "Error al buscar empleado";
    showAlert.value = true;
  } finally {
    loadingBuscarEntrada.value = false;
  }
}

// -------------------- Buscar Usuario Salida --------------------
async function buscarUsuarioSalida() {
  loadingBuscarSalida.value = true;
  errorSalida.value = null;
  userSalida.value = null;

  try {
    const resp = await getEmpleadoBiometricoSalida(textoSalida.value.trim());

    if (resp?.status === "error") {
      alertMessage.value = resp?.message || "No se pudo obtener el empleado";
      showAlert.value = true;
      return;
    }

    const u = resp?.data?.[0];
    if (!u) {
      alertMessage.value = "No se encontró información del empleado";
      showAlert.value = true;
      return;
    }

    userSalida.value = u;
  } catch (e: any) {
    alertMessage.value = e?.message || "Error al buscar empleado";
    showAlert.value = true;
  } finally {
    loadingBuscarSalida.value = false;
  }
}

// -------------------- Capturar & Comparar Entrada --------------------
async function capturarYCompararEntrada() {
  if (!userEntrada.value?.fotos) {
    errorEntrada.value = "El usuario no trae foto para comparar.";
    return;
  }
  if (!camaraActiva.value || !videoRef.value) {
    errorEntrada.value = "Activa la cámara primero.";
    return;
  }

  loadingCompareEntrada.value = true;
  errorEntrada.value = null;
  resultadoEntrada.value = null;
  scoreEntrada.value = null;
  passedEntrada.value = null;

  try {
    const face1 = await urlToBlob(userEntrada.value.fotos);
    const face2 = await captureVideoFrameToBlob(videoRef.value);

    const data = await similarity(face1, face2);
    resultadoEntrada.value = data;

    const s = data?.similarity ?? data?.score ?? data?.value ?? null;
    if (typeof s !== "number") throw new Error("Luxand no devolvió un score numérico.");

    scoreEntrada.value = s;
    passedEntrada.value = s >= THRESHOLD;

    if (passedEntrada.value !== true) {
      loadingMessage.value = "Biométrico no aprobado";
      showLoading.value = true;
      return;
    }

    // ✅ Login biométrico -> guarda token/id
    const loginResp = await biometricoLogin(userEntrada.value.id, true);
    if (loginResp?.token) localStorage.setItem("token", loginResp.token);
    if (loginResp?.usuario?.id) localStorage.setItem("user_id", String(loginResp.usuario.id));

    // ✅ Registrar ENTRADA
    try {
      loadingMessage.value = "Registrando entrada...";
      showLoading.value = true;

      await registroEmpleadoBiometricoEntrada(loginResp.usuario.id);

      loadingMessage.value = "Registro de entrada exitoso";
      showLoading.value = true;

      setTimeout(() => {
        showLoading.value = false;
        closeEntrada();
      }, 1200);
    } catch (e) {
      loadingMessage.value = "Registro de entrada fallido, intenta de nuevo";
      showLoading.value = true;
    }
  } catch (e: any) {
    errorEntrada.value = e?.message || "Error en biométrico";
  } finally {
    loadingCompareEntrada.value = false;
  }
}

// -------------------- Capturar & Comparar Salida --------------------
async function capturarYCompararSalida() {
  if (!userSalida.value?.fotos) {
    errorSalida.value = "El usuario no trae foto para comparar.";
    return;
  }
  if (!camaraActiva.value || !videoRef.value) {
    errorSalida.value = "Activa la cámara primero.";
    return;
  }

  loadingCompareSalida.value = true;
  errorSalida.value = null;
  resultadoSalida.value = null;
  scoreSalida.value = null;
  passedSalida.value = null;

  try {
    const face1 = await urlToBlob(userSalida.value.fotos);
    const face2 = await captureVideoFrameToBlob(videoRef.value);

    const data = await similarity(face1, face2);
    resultadoSalida.value = data;

    const s = data?.similarity ?? data?.score ?? data?.value ?? null;
    if (typeof s !== "number") throw new Error("Luxand no devolvió un score numérico.");

    scoreSalida.value = s;
    passedSalida.value = s >= THRESHOLD;

    if (passedSalida.value !== true) {
      loadingMessage.value = "Biométrico no aprobado";
      showLoading.value = true;
      return;
    }

    // ✅ Login biométrico -> guarda token/id
    const loginResp = await biometricoLogin(userSalida.value.id, true);
    if (loginResp?.token) localStorage.setItem("token", loginResp.token);
    if (loginResp?.usuario?.id) localStorage.setItem("user_id", String(loginResp.usuario.id));

    // ✅ Registrar SALIDA
    try {
      loadingMessage.value = "Registrando salida...";
      showLoading.value = true;

      await registroEmpleadoBiometricoSalida(loginResp.usuario.id);

      loadingMessage.value = "Registro de salida exitoso";
      showLoading.value = true;

      setTimeout(() => {
        showLoading.value = false;
        closeSalida();
      }, 1200);
    } catch (e) {
      loadingMessage.value = "Registro de salida fallido, intenta de nuevo";
      showLoading.value = true;
    }
  } catch (e: any) {
    errorSalida.value = e?.message || "Error en biométrico";
  } finally {
    loadingCompareSalida.value = false;
  }
}

onBeforeUnmount(() => {
  detenerCamara();
});
</script>
