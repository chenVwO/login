<script setup>
import { computed, ref } from "vue";
import AnimatedCharacters from "./components/AnimatedCharacters.vue";

const view = ref("login");
const username = ref("");
const password = ref("");
const remember = ref(false);
const showPassword = ref(false);
const isTyping = ref(false);
const isPasswordActive = ref(false);
const isLoading = ref(false);
const error = ref("");
const currentUser = ref(null);
let typingTimer = 0;

const passwordLength = computed(() => password.value.length);

function markTyping(field) {
  isTyping.value = true;
  isPasswordActive.value = field === "password";
  window.clearTimeout(typingTimer);
  typingTimer = window.setTimeout(() => {
    isTyping.value = false;
    isPasswordActive.value = false;
  }, 700);
}

function togglePassword() {
  showPassword.value = !showPassword.value;
  markTyping("password");
}

async function login() {
  error.value = "";
  if (!username.value.trim()) {
    error.value = "请输入账号。";
    return;
  }
  if (!password.value) {
    error.value = "请输入密码。";
    return;
  }

  isLoading.value = true;
  await new Promise((resolve) => window.setTimeout(resolve, 600));
  currentUser.value = {
    id: `demo-${Date.now()}`,
    username: username.value.trim(),
  };
  isLoading.value = false;
  view.value = "dashboard";
}

function resetPassword() {
  error.value = "";
  if (!username.value.trim()) {
    error.value = "请输入需要找回密码的账号。";
    return;
  }
  view.value = "resetSent";
  window.setTimeout(() => {
    view.value = "login";
  }, 1800);
}

function logout() {
  currentUser.value = null;
  password.value = "";
  showPassword.value = false;
  view.value = "login";
}
</script>

<template>
  <main v-if="view === 'login'" class="login-layout">
    <section class="scene-panel" aria-label="登录角色动画">
      <div class="scene-inner">
        <AnimatedCharacters
          :is-typing="isTyping"
          :is-password-active="isPasswordActive"
          :show-password="showPassword"
          :password-length="passwordLength"
        />
      </div>
    </section>

    <section class="form-panel">
      <div class="form-container">
        <header class="form-title">
          <h1>账号登录</h1>
          <p>请输入账号和密码进入系统</p>
        </header>

        <form class="login-form" @submit.prevent="login">
          <div class="field-group">
            <label for="username">账号</label>
            <input
              id="username"
              v-model="username"
              type="text"
              placeholder="请输入账号"
              autocomplete="username"
              @input="markTyping('username')"
            />
          </div>

          <div class="field-group">
            <label for="password">密码</label>
            <div class="password-field">
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="请输入密码"
                autocomplete="current-password"
                @input="markTyping('password')"
              />
              <button
                type="button"
                class="icon-button"
                :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                :title="showPassword ? '隐藏密码' : '显示密码'"
                @click="togglePassword"
              >
                <svg v-if="!showPassword" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                  <path d="M9.5 5.4A10.7 10.7 0 0 1 12 5c6.1 0 9.5 7 9.5 7a16.5 16.5 0 0 1-3 3.8" />
                  <path d="M6.5 6.8C3.9 8.6 2.5 12 2.5 12s3.4 7 9.5 7c1.3 0 2.4-.3 3.5-.8" />
                </svg>
              </button>
            </div>
          </div>

          <div class="form-options">
            <label class="remember-option">
              <input v-model="remember" type="checkbox" />
              <span>记住账号</span>
            </label>
            <button type="button" class="text-link" @click="view = 'forgot'">忘记密码？</button>
          </div>

          <p v-if="error" class="error-message">{{ error }}</p>

          <button type="submit" class="primary-button" :disabled="isLoading">
            {{ isLoading ? "登录中..." : "登录" }}
          </button>
        </form>
      </div>
    </section>
  </main>

  <main v-else-if="view === 'forgot'" class="simple-page">
    <section class="simple-panel">
      <h1>找回密码</h1>
      <p>请输入账号，系统会模拟发送重置指引。</p>
      <form class="login-form" @submit.prevent="resetPassword">
        <div class="field-group">
          <label for="forgot-account">账号</label>
          <input id="forgot-account" v-model="username" type="text" placeholder="请输入账号" autocomplete="username" />
        </div>
        <p v-if="error" class="error-message">{{ error }}</p>
        <button type="submit" class="primary-button">发送重置指引</button>
      </form>
      <button type="button" class="secondary-button" @click="view = 'login'">返回登录</button>
    </section>
  </main>

  <main v-else-if="view === 'resetSent'" class="simple-page">
    <section class="simple-panel">
      <h1>重置指引已发送</h1>
      <p>即将返回登录页。</p>
    </section>
  </main>

  <main v-else class="simple-page">
    <section class="simple-panel">
      <div class="user-mark">✓</div>
      <h1>登录成功</h1>
      <p>当前账号：{{ currentUser?.username }}</p>
      <button type="button" class="primary-button" @click="logout">退出</button>
    </section>
  </main>
</template>
