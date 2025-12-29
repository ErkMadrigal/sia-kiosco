<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>

      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="tab1" href="/tabs/tab1">
          <ion-icon aria-hidden="true" :icon="fingerPrintOutline" />
          <ion-label>Biométrico</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="tab2" href="/tabs/tab2">
          <ion-icon aria-hidden="true" :icon="clipboardOutline" />
          <ion-label>Incidencias</ion-label>
        </ion-tab-button>

        <!-- 🚪 EXIT -->
        <ion-tab-button tab="exit" @click.prevent="openAlert">
          <ion-icon aria-hidden="true" :icon="exitOutline" />
          <ion-label>Exit</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>

    <!-- ✅ ALERT DE CONFIRMACIÓN -->
    <ion-alert
      :is-open="showAlert"
      header="Cerrar sesión"
      message="¿Deseas cerrar sesión?"
      :buttons="alertButtons"
      @didDismiss="showAlert = false"
    />
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonTabBar,
  IonTabButton,
  IonTabs,
  IonLabel,
  IonIcon,
  IonPage,
  IonRouterOutlet,
  IonAlert
} from '@ionic/vue';

import { fingerPrintOutline, exitOutline, clipboardOutline } from 'ionicons/icons';

import { ref } from "vue";
import { useRouter } from "vue-router";
import { clearSession } from "@/services/auth";

const router = useRouter();

// controla el alert
const showAlert = ref(false);

// botones del alert
const alertButtons = [
  {
    text: "Cancelar",
    role: "cancel"
  },
  {
    text: "Cerrar sesión",
    role: "destructive",
    handler: () => {
      clearSession();           // ❌ borra token + user_id
      router.replace("/login"); // 👉 redirige a login
    }
  }
];

// abre el alert
function openAlert() {
  showAlert.value = true;
}
</script>
