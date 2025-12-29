<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Configuración</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-button
        expand="block"
        color="danger"
        @click="logout"
      >
        Cerrar sesión
      </ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { useRouter } from "vue-router";
import { clearSession } from "@/services/auth";

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton
} from "@ionic/vue";

const router = useRouter();

function logout() {
  clearSession();                 // ❌ borra token + user_id
  router.replace("/login");       // 👉 regresa a login
}
</script>
