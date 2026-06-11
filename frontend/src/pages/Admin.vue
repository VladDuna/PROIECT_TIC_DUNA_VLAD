<template>
  <div>
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-6">
      <div>
        <div class="text-h4 font-weight-bold">Panou administrare</div>
        <div class="text-medium-emphasis">
          Gestionează meniul, utilizatorii, comenzile și mesajele CalenDiet.
        </div>
      </div>

      <div class="d-flex flex-wrap ga-2">
        <v-btn variant="tonal" prepend-icon="mdi-refresh" :loading="ordersLoading || contactMessagesLoading" @click="refreshAll">
          Reîncarcă datele
        </v-btn>
      </div>
    </div>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
      {{ error }}
    </v-alert>

    <v-tabs v-model="tab" class="mb-4">
      <v-tab value="dashboard">Dashboard</v-tab>
      <v-tab value="recipes">Mese</v-tab>
      <v-tab value="users">Utilizatori</v-tab>
      <v-tab value="orders">Comenzi</v-tab>
      <v-tab value="messages">Mesaje contact</v-tab>
    </v-tabs>

    <v-window v-model="tab">
      <!-- DASHBOARD -->
      <v-window-item value="dashboard">
        <v-row class="mb-4">
          <v-col v-for="card in dashboardCards" :key="card.title" cols="12" sm="6" md="4" lg="3">
            <v-card rounded="xl" elevation="8" class="h-100">
              <div class="pa-4">
                <div class="d-flex align-center justify-space-between mb-3">
                  <v-icon :icon="card.icon" :color="card.color" size="34" />
                  <v-chip size="small" label :color="card.color" variant="tonal">
                    {{ card.badge }}
                  </v-chip>
                </div>
                <div class="text-h4 font-weight-bold">{{ card.value }}</div>
                <div class="font-weight-medium">{{ card.title }}</div>
                <div class="text-body-2 text-medium-emphasis mt-1">{{ card.hint }}</div>
              </div>
            </v-card>
          </v-col>
        </v-row>

        <v-row>
          <v-col cols="12" md="7">
            <v-card rounded="xl" elevation="8" class="h-100">
              <div class="pa-4">
                <div class="d-flex align-center justify-space-between ga-3 mb-3">
                  <div>
                    <div class="text-h6 font-weight-bold">Ultimele comenzi</div>
                    <div class="text-body-2 text-medium-emphasis">
                      O privire rapidă asupra comenzilor plasate recent.
                    </div>
                  </div>
                  <v-btn variant="tonal" size="small" @click="tab = 'orders'">
                    Vezi toate
                  </v-btn>
                </div>

                <v-alert v-if="ordersError" type="error" variant="tonal" class="mb-3">
                  {{ ordersError }}
                </v-alert>

                <div v-if="ordersLoading" class="text-medium-emphasis py-6">
                  Se încarcă comenzile...
                </div>

                <v-card v-else-if="latestOrders.length === 0" variant="tonal" rounded="lg" class="pa-5 text-center">
                  <v-icon icon="mdi-receipt-text-outline" size="48" class="mb-2" />
                  <div class="font-weight-bold">Nu există comenzi încă</div>
                  <div class="text-body-2 text-medium-emphasis">
                    După checkout, comenzile vor apărea aici și vor putea fi actualizate de admin.
                  </div>
                </v-card>

                <div v-else class="d-flex flex-column ga-3">
                  <v-card v-for="order in latestOrders" :key="order.id" variant="tonal" rounded="lg">
                    <div class="pa-3 d-flex flex-wrap align-center justify-space-between ga-3">
                      <div>
                        <div class="font-weight-bold">Comandă #{{ shortOrderId(order.id) }}</div>
                        <div class="text-body-2 text-medium-emphasis">
                          {{ order.customer?.name || 'Client fără nume' }} · {{ formatOrderDate(order.createdAt) }}
                        </div>
                      </div>

                      <div class="d-flex flex-wrap ga-2 align-center">
                        <v-chip label size="small" :color="statusChipColor(order.status)" variant="tonal">
                          {{ statusLabel(order.status) }}
                        </v-chip>
                        <v-chip label size="small" :color="paymentStatusColor(order.paymentStatus)" variant="tonal">
                          {{ paymentStatusLabel(order.paymentStatus) }}
                        </v-chip>
                        <v-chip label size="small" color="primary" variant="flat">
                          {{ formatPrice(order.total) }}
                        </v-chip>
                      </div>
                    </div>
                  </v-card>
                </div>
              </div>
            </v-card>
          </v-col>

          <v-col cols="12" md="5">
            <v-card rounded="xl" elevation="8" class="h-100">
              <div class="pa-4">
                <div class="text-h6 font-weight-bold mb-1">Status operațional</div>
                <div class="text-body-2 text-medium-emphasis mb-4">
                  Distribuție simplă pentru comenzile salvate în Firestore.
                </div>

                <div class="d-flex flex-column ga-3">
                  <div v-for="status in statusItems" :key="status.value" class="d-flex align-center justify-space-between">
                    <div class="d-flex align-center ga-2">
                      <v-chip label size="small" :color="statusChipColor(status.value)" variant="tonal">
                        {{ status.title }}
                      </v-chip>
                    </div>
                    <strong>{{ statusCounts[status.value] || 0 }}</strong>
                  </div>
                </div>

                <v-divider class="my-4" />

                <div class="text-subtitle-2 font-weight-bold mb-2">Acțiuni rapide</div>
                <div class="d-flex flex-wrap ga-2">
                  <v-btn size="small" variant="tonal" @click="tab = 'orders'">Comenzi</v-btn>
                  <v-btn size="small" variant="tonal" @click="tab = 'messages'">Mesaje</v-btn>
                  <v-btn size="small" variant="tonal" :to="{ name: 'adminPlans' }">Admin planuri</v-btn>
                  <v-btn size="small" variant="tonal" :to="{ name: 'adminNewsletter' }">Newsletter</v-btn>
                  <v-btn size="small" variant="tonal" :to="{ name: 'adminSettings' }">Setări platformă</v-btn>
                  <v-btn size="small" variant="tonal" :to="{ name: 'adminPromoCodes' }">Promoții</v-btn>
                  <v-btn size="small" variant="tonal" :to="{ name: 'recipes' }">Vezi Meniul</v-btn>
                </div>
              </div>
            </v-card>
          </v-col>
        </v-row>
      </v-window-item>

      <!-- MEALS CRUD -->
      <v-window-item value="recipes">
        <div class="d-flex align-center justify-space-between mb-4">
          <div>
            <div class="text-h6 font-weight-bold">Gestionare mese</div>
            <div class="text-body-2 text-medium-emphasis">
              Mesele din această listă apar în pagina Meniu și pot fi adăugate în coș.
            </div>
          </div>
          <v-btn color="primary" variant="flat" @click="openCreate">
            Adaugă masă
          </v-btn>
        </div>

        <v-data-table
          :items="recipes"
          :headers="headers"
          item-key="id"
          density="comfortable"
        >
          <template #item.price="{ item }">
            {{ formatPrice(item.price) }}
          </template>

          <template #item.actions="{ item }">
            <v-btn size="small" variant="text" @click="openEdit(item)">Editează</v-btn>
            <v-btn size="small" variant="text" color="error" @click="del(item)">Șterge</v-btn>
          </template>

          <template #no-data>
            <div class="pa-8 text-center">
              <v-icon icon="mdi-food-off-outline" size="48" class="mb-2" />
              <div class="font-weight-bold">Nu există mese în meniu</div>
              <div class="text-body-2 text-medium-emphasis mb-3">
                Adaugă prima masă pentru ca utilizatorii să poată construi comenzi.
              </div>
              <v-btn color="primary" variant="flat" @click="openCreate">Adaugă masă</v-btn>
            </div>
          </template>
        </v-data-table>

        <v-dialog v-model="dialog" max-width="820">
          <v-card rounded="xl">
            <v-card-title class="font-weight-bold">
              {{ editingId ? "Editează masa" : "Masă nouă" }}
            </v-card-title>

            <v-card-text>
              <v-alert v-if="formError" type="error" variant="tonal" class="mb-4">
                {{ formError }}
              </v-alert>

              <v-row>
                <v-col cols="12" md="7">
                  <v-text-field v-model="form.name" label="Nume *" />
                  <v-text-field v-model="form.imageUrl" label="URL imagine (opțional)" />
                  <v-textarea v-model="form.description" label="Descriere *" rows="3" />
                </v-col>

                <v-col cols="12" md="5">
                  <v-text-field v-model.number="form.price" type="number" min="0" label="Preț (lei) *" />
                  <v-text-field v-model.number="form.calories" type="number" min="0" label="Calorii" />
                  <v-text-field v-model.number="form.protein" type="number" min="0" label="Proteine" />
                  <v-text-field v-model.number="form.carbs" type="number" min="0" label="Carbohidrați" />
                  <v-text-field v-model.number="form.fiber" type="number" min="0" label="Fibre" />
                  <v-text-field v-model.number="form.prepTime" type="number" min="0" label="Timp preparare (minute)" />
                </v-col>
              </v-row>

              <v-divider class="my-4" />

              <div class="font-weight-bold mb-2">Încadrare masă</div>
              <v-checkbox v-model="form.mealTypes" value="breakfast" label="Mic dejun" hide-details />
              <v-checkbox v-model="form.mealTypes" value="lunch" label="Prânz" hide-details />
              <v-checkbox v-model="form.mealTypes" value="dinner" label="Cină" hide-details />

              <v-divider class="my-4" />

              <v-textarea
                v-model="ingredientsText"
                label="Ingrediente (1 pe linie)"
                rows="4"
              />
              <v-textarea
                v-model="stepsText"
                label="Pași / detalii preparare (1 pe linie)"
                rows="5"
              />
            </v-card-text>

            <v-card-actions>
              <v-spacer />
              <v-btn variant="text" @click="dialog=false">Renunță</v-btn>
              <v-btn color="primary" variant="flat" @click="saveRecipe">
                Salvează
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-window-item>

      <!-- USERS READONLY -->
      <v-window-item value="users">
        <div class="text-h6 font-weight-bold mb-1">Utilizatori</div>
        <div class="text-body-2 text-medium-emphasis mb-4">
          Listă read-only cu utilizatorii existenți în aplicație.
        </div>

        <v-data-table
          :items="users"
          :headers="userHeaders"
          item-key="id"
          density="comfortable"
        >
          <template #no-data>
            <div class="pa-8 text-center">
              <v-icon icon="mdi-account-group-outline" size="48" class="mb-2" />
              <div class="font-weight-bold">Nu există utilizatori de afișat</div>
              <div class="text-body-2 text-medium-emphasis">
                După înregistrare, conturile vor apărea aici.
              </div>
            </div>
          </template>
        </v-data-table>
      </v-window-item>

      <!-- ORDERS ADMIN -->
      <v-window-item value="orders">
        <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
          <div>
            <div class="text-h6 font-weight-bold">Comenzi</div>
            <div class="text-body-2 text-medium-emphasis">
              Panou operațional pentru căutare, filtrare, status comandă, status plată și note interne.
            </div>
          </div>

          <div class="d-flex flex-wrap ga-2">
            <v-btn variant="tonal" prepend-icon="mdi-file-export-outline" :disabled="filteredAdminOrders.length === 0" @click="exportAdminOrdersCsv">
              Export CSV
            </v-btn>
            <v-btn variant="tonal" :loading="ordersLoading" @click="loadOrders">
              Reîncarcă
            </v-btn>
          </div>
        </div>

        <v-alert type="info" variant="tonal" class="mb-4">
          Statusul comenzii descrie procesarea/livrarea, iar statusul plății descrie încasarea. Pentru Stripe test mode, câmpul
          <strong>paymentStatus</strong> va fi util când legăm plata online de comandă.
        </v-alert>

        <v-alert v-if="ordersError" type="error" variant="tonal" class="mb-4">
          {{ ordersError }}
        </v-alert>

        <v-row class="mb-4">
          <v-col v-for="card in orderManagementCards" :key="card.title" cols="12" sm="6" md="3">
            <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
              <div class="d-flex align-center justify-space-between mb-2">
                <v-icon :icon="card.icon" :color="card.color" size="30" />
                <v-chip size="small" label :color="card.color" variant="tonal">{{ card.badge }}</v-chip>
              </div>
              <div class="text-h5 font-weight-bold">{{ card.value }}</div>
              <div class="font-weight-medium">{{ card.title }}</div>
              <div class="text-body-2 text-medium-emphasis">{{ card.hint }}</div>
            </v-card>
          </v-col>
        </v-row>

        <v-card rounded="xl" elevation="6" class="mb-4">
          <div class="pa-4">
            <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-3">
              <div>
                <div class="text-subtitle-1 font-weight-bold">Filtre comenzi</div>
                <div class="text-body-2 text-medium-emphasis">
                  Caută după client, telefon, email, adresă, produse sau ID comandă.
                </div>
              </div>
              <v-btn variant="text" prepend-icon="mdi-filter-remove-outline" @click="resetOrderFilters">
                Resetează filtrele
              </v-btn>
            </div>

            <v-row>
              <v-col cols="12" md="4">
                <v-text-field
                  v-model="orderSearch"
                  label="Caută comandă / client / produs"
                  prepend-inner-icon="mdi-magnify"
                  variant="outlined"
                  density="compact"
                  hide-details
                />
              </v-col>
              <v-col cols="12" sm="6" md="2">
                <v-select
                  v-model="orderStatusFilter"
                  :items="statusFilterItems"
                  label="Status comandă"
                  variant="outlined"
                  density="compact"
                  hide-details
                />
              </v-col>
              <v-col cols="12" sm="6" md="2">
                <v-select
                  v-model="orderPaymentFilter"
                  :items="paymentStatusFilterItems"
                  label="Status plată"
                  variant="outlined"
                  density="compact"
                  hide-details
                />
              </v-col>
              <v-col cols="12" sm="6" md="2">
                <v-text-field
                  v-model="orderDateFrom"
                  type="date"
                  label="Livrare de la"
                  variant="outlined"
                  density="compact"
                  hide-details
                />
              </v-col>
              <v-col cols="12" sm="6" md="2">
                <v-text-field
                  v-model="orderDateTo"
                  type="date"
                  label="Livrare până la"
                  variant="outlined"
                  density="compact"
                  hide-details
                />
              </v-col>
            </v-row>

            <div class="d-flex flex-wrap ga-2 mt-4">
              <v-chip
                label
                color="primary"
                :variant="orderStatusFilter === 'ALL' ? 'flat' : 'tonal'"
                @click="orderStatusFilter = 'ALL'"
              >
                Toate ({{ orders.length }})
              </v-chip>
              <v-chip
                v-for="status in statusItems"
                :key="status.value"
                label
                :color="statusChipColor(status.value)"
                :variant="orderStatusFilter === status.value ? 'flat' : 'tonal'"
                @click="orderStatusFilter = status.value"
              >
                {{ status.title }} ({{ statusCounts[status.value] || 0 }})
              </v-chip>
            </div>
          </div>
        </v-card>

        <v-data-table
          :items="filteredAdminOrders"
          :headers="orderHeaders"
          :loading="ordersLoading"
          item-key="id"
          density="comfortable"
          :items-per-page="10"
        >
          <template #item.id="{ item }">
            <div class="font-weight-bold">#{{ shortOrderId(item.id) }}</div>
            <v-chip v-if="(item.priority || 'NORMAL') === 'HIGH'" size="x-small" label color="error" variant="tonal">
              Prioritară
            </v-chip>
          </template>

          <template #item.createdAt="{ item }">
            {{ formatOrderDate(item.createdAt) }}
          </template>

          <template #item.customer="{ item }">
            <div class="font-weight-medium">{{ item.customer?.name || "Client fără nume" }}</div>
            <div class="text-caption text-medium-emphasis">
              {{ item.customer?.phone || "fără telefon" }} · {{ item.customer?.email || "fără email" }}
            </div>
          </template>

          <template #item.deliveryDate="{ item }">
            <div>{{ item.deliveryDate || "—" }}</div>
            <div class="text-caption text-medium-emphasis">{{ item.deliveryWindow || "fără interval" }}</div>
          </template>

          <template #item.total="{ item }">
            {{ formatPrice(item.total) }}
          </template>

          <template #item.paymentStatus="{ item }">
            <v-select
              :model-value="item.paymentStatus || 'UNPAID'"
              :items="paymentStatusItems"
              density="compact"
              variant="outlined"
              hide-details
              style="min-width: 155px"
              :disabled="orderUpdatingId === item.id"
              @update:model-value="(value) => changePaymentStatus(item, value)"
            >
              <template #selection="{ item: selected }">
                <v-chip size="small" label :color="paymentStatusColor(selected.value)" variant="tonal">
                  {{ selected.title }}
                </v-chip>
              </template>
            </v-select>
          </template>

          <template #item.status="{ item }">
            <v-select
              :model-value="item.status || 'PENDING'"
              :items="statusItems"
              density="compact"
              variant="outlined"
              hide-details
              style="min-width: 175px"
              :disabled="orderUpdatingId === item.id"
              @update:model-value="(value) => changeOrderStatus(item, value)"
            >
              <template #selection="{ item: selected }">
                <v-chip
                  size="small"
                  label
                  :color="statusChipColor(selected.value)"
                  variant="tonal"
                >
                  {{ selected.title }}
                </v-chip>
              </template>
            </v-select>
          </template>

          <template #item.items="{ item }">
            <div>{{ formatItemsCount(item.items) }}</div>
            <div class="text-caption text-medium-emphasis">
              {{ summarizeOrderTypes(item.items) }}
            </div>
          </template>

          <template #item.actions="{ item }">
            <div class="d-flex align-center ga-1">
              <v-btn size="small" variant="text" @click="openOrderDetails(item)">
                Detalii
              </v-btn>
              <v-menu>
                <template #activator="{ props }">
                  <v-btn v-bind="props" size="small" icon="mdi-dots-vertical" variant="text" />
                </template>
                <v-list density="compact">
                  <v-list-item @click="quickUpdateOrder(item, { status: 'CONFIRMED' })">
                    <v-list-item-title>Confirmă</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="quickUpdateOrder(item, { status: 'PREPARING' })">
                    <v-list-item-title>Marchează în pregătire</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="quickUpdateOrder(item, { status: 'DELIVERED', paymentStatus: 'PAID' })">
                    <v-list-item-title>Marchează livrată + plătită</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="quickUpdateOrder(item, { priority: (item.priority || 'NORMAL') === 'HIGH' ? 'NORMAL' : 'HIGH' })">
                    <v-list-item-title>{{ (item.priority || 'NORMAL') === 'HIGH' ? 'Scoate prioritatea' : 'Setează prioritară' }}</v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
            </div>
          </template>

          <template #no-data>
            <div class="pa-8 text-center">
              <v-icon icon="mdi-receipt-text-remove-outline" size="48" class="mb-2" />
              <div class="font-weight-bold">Nu există comenzi pentru filtrul curent</div>
              <div class="text-body-2 text-medium-emphasis mb-3">
                Modifică filtrele sau așteaptă comenzi noi plasate prin checkout.
              </div>
              <v-btn variant="tonal" @click="resetOrderFilters">
                Resetează filtrele
              </v-btn>
            </div>
          </template>
        </v-data-table>

        <v-dialog v-model="detailsDialog" max-width="980">
          <v-card v-if="selectedOrder" rounded="xl">
            <v-card-title class="font-weight-bold d-flex flex-wrap align-center justify-space-between ga-2">
              <span>Comandă #{{ shortOrderId(selectedOrder.id) }}</span>
              <div class="d-flex flex-wrap ga-2">
                <v-chip label :color="statusChipColor(selectedOrder.status)" variant="tonal">
                  {{ statusLabel(selectedOrder.status) }}
                </v-chip>
                <v-chip label :color="paymentStatusColor(selectedOrder.paymentStatus)" variant="tonal">
                  {{ paymentStatusLabel(selectedOrder.paymentStatus) }}
                </v-chip>
              </div>
            </v-card-title>

            <v-card-text>
              <v-alert v-if="ordersError" type="error" variant="tonal" class="mb-4">
                {{ ordersError }}
              </v-alert>

              <v-row>
                <v-col cols="12" md="6">
                  <v-card variant="tonal" rounded="lg">
                    <div class="pa-3">
                      <div class="font-weight-bold mb-2">Client</div>
                      <div>{{ selectedOrder.customer?.name || "—" }}</div>
                      <div class="text-body-2 text-medium-emphasis">{{ selectedOrder.customer?.phone || "—" }}</div>
                      <div class="text-body-2 text-medium-emphasis">{{ selectedOrder.customer?.email || "—" }}</div>
                    </div>
                  </v-card>
                </v-col>

                <v-col cols="12" md="6">
                  <v-card variant="tonal" rounded="lg">
                    <div class="pa-3">
                      <div class="font-weight-bold mb-2">Livrare</div>
                      <div>{{ formatAddress(selectedOrder.address) }}</div>
                      <div class="text-body-2 text-medium-emphasis">Data: {{ selectedOrder.deliveryDate || "—" }}</div>
                      <div class="text-body-2 text-medium-emphasis">Interval: {{ selectedOrder.deliveryWindow || "—" }}</div>
                      <div class="text-body-2 text-medium-emphasis">Metodă plată: {{ paymentLabel(selectedOrder.paymentMethod) }}</div>
                    </div>
                  </v-card>
                </v-col>
              </v-row>

              <v-row class="mt-1">
                <v-col cols="12" sm="6" md="3">
                  <v-select v-model="orderAdminForm.status" :items="statusItems" label="Status comandă" variant="outlined" density="compact" />
                </v-col>
                <v-col cols="12" sm="6" md="3">
                  <v-select v-model="orderAdminForm.paymentStatus" :items="paymentStatusItems" label="Status plată" variant="outlined" density="compact" />
                </v-col>
                <v-col cols="12" sm="6" md="3">
                  <v-select v-model="orderAdminForm.priority" :items="priorityItems" label="Prioritate" variant="outlined" density="compact" />
                </v-col>
                <v-col cols="12" sm="6" md="3">
                  <v-text-field v-model="orderAdminForm.deliveryWindow" label="Interval livrare" placeholder="ex. 12:00 - 14:00" variant="outlined" density="compact" />
                </v-col>
              </v-row>

              <div class="d-flex flex-wrap ga-2 mb-4">
                <v-btn size="small" variant="tonal" @click="quickUpdateSelected({ status: 'CONFIRMED' })">Confirmă</v-btn>
                <v-btn size="small" variant="tonal" @click="quickUpdateSelected({ status: 'PREPARING' })">În pregătire</v-btn>
                <v-btn size="small" variant="tonal" @click="quickUpdateSelected({ status: 'DELIVERED', paymentStatus: 'PAID' })">Livrată + plătită</v-btn>
                <v-btn size="small" variant="tonal" color="error" @click="quickUpdateSelected({ status: 'CANCELLED' })">Anulează</v-btn>
              </div>

              <v-divider class="my-4" />

              <div class="font-weight-bold mb-2">Produse comandate</div>

              <v-table density="comfortable">
                <thead>
                  <tr>
                    <th>Produs</th>
                    <th>Tip</th>
                    <th class="text-right">Cantitate</th>
                    <th class="text-right">Preț</th>
                    <th class="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in selectedOrder.items || []" :key="item.id || item.mealId || item.planId || item.name">
                    <td>{{ item.name }}</td>
                    <td>{{ item.type === 'plan' ? `Plan ${item.durationDays || 1} zile` : 'Masă' }}</td>
                    <td class="text-right">{{ item.quantity || 1 }}</td>
                    <td class="text-right">{{ formatPrice(item.price) }}</td>
                    <td class="text-right">{{ formatPrice((item.price || 0) * (item.quantity || 1)) }}</td>
                  </tr>
                </tbody>
              </v-table>

              <div class="d-flex justify-end mt-4">
                <v-chip label color="primary" variant="tonal">
                  Total: {{ formatPrice(selectedOrder.total) }}
                </v-chip>
              </div>

              <v-alert v-if="selectedOrder.notes" type="info" variant="tonal" class="mt-4">
                Observații client: {{ selectedOrder.notes }}
              </v-alert>

              <v-textarea
                v-model="orderAdminForm.adminNote"
                label="Notă admin internă"
                variant="outlined"
                rows="3"
                class="mt-4"
                counter="1000"
              />
            </v-card-text>

            <v-card-actions>
              <v-spacer />
              <v-btn variant="text" @click="detailsDialog=false">Închide</v-btn>
              <v-btn color="primary" variant="flat" :loading="orderUpdatingId === selectedOrder.id" @click="saveOrderAdminFields">
                Salvează modificările
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-window-item>

      <!-- CONTACT MESSAGES ADMIN -->
      <v-window-item value="messages">
        <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
          <div>
            <div class="text-h6 font-weight-bold">Mesaje contact</div>
            <div class="text-body-2 text-medium-emphasis">
              Mesajele trimise din pagina Contact sunt salvate în Firestore și pot fi urmărite de admin.
            </div>
          </div>

          <v-btn variant="tonal" :loading="contactMessagesLoading" @click="loadContactMessages">
            Reîncarcă
          </v-btn>
        </div>

        <v-alert v-if="contactMessagesError" type="error" variant="tonal" class="mb-4">
          {{ contactMessagesError }}
        </v-alert>

        <v-row class="mb-4">
          <v-col cols="12" sm="4">
            <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
              <div class="text-h5 font-weight-bold">{{ contactMessages.length }}</div>
              <div class="font-weight-medium">Mesaje totale</div>
              <div class="text-body-2 text-medium-emphasis">Ultimele mesaje trimise de utilizatori.</div>
            </v-card>
          </v-col>
          <v-col cols="12" sm="4">
            <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
              <div class="text-h5 font-weight-bold">{{ unreadContactMessages }}</div>
              <div class="font-weight-medium">Mesaje noi</div>
              <div class="text-body-2 text-medium-emphasis">Necesită verificare din partea adminului.</div>
            </v-card>
          </v-col>
          <v-col cols="12" sm="4">
            <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
              <div class="text-h5 font-weight-bold">{{ resolvedContactMessages }}</div>
              <div class="font-weight-medium">Rezolvate</div>
              <div class="text-body-2 text-medium-emphasis">Mesaje marcate ca închise.</div>
            </v-card>
          </v-col>
        </v-row>

        <v-data-table
          :items="contactMessages"
          :headers="contactMessageHeaders"
          :loading="contactMessagesLoading"
          item-key="id"
          density="comfortable"
          :items-per-page="10"
        >
          <template #item.id="{ item }">
            #{{ shortMessageId(item.id) }}
          </template>

          <template #item.createdAt="{ item }">
            {{ formatContactDate(item.createdAt) }}
          </template>

          <template #item.name="{ item }">
            <div class="font-weight-medium">{{ item.name || 'Utilizator' }}</div>
            <div class="text-caption text-medium-emphasis">{{ item.email || item.userEmail || 'fără email' }}</div>
          </template>

          <template #item.reason="{ item }">
            <v-chip label size="small" variant="tonal">
              {{ item.reason || 'Contact' }}
            </v-chip>
          </template>

          <template #item.status="{ item }">
            <v-select
              :model-value="item.status || 'NEW'"
              :items="contactStatusItems"
              density="compact"
              variant="outlined"
              hide-details
              style="min-width: 155px"
              :disabled="contactMessageUpdatingId === item.id"
              @update:model-value="(value) => changeContactMessageStatus(item, value)"
            >
              <template #selection="{ item: selected }">
                <v-chip size="small" label :color="contactStatusColor(selected.value)" variant="tonal">
                  {{ selected.title }}
                </v-chip>
              </template>
            </v-select>
          </template>

          <template #item.actions="{ item }">
            <v-btn size="small" variant="text" @click="openContactMessageDetails(item)">
              Detalii
            </v-btn>
          </template>

          <template #no-data>
            <div class="pa-8 text-center">
              <v-icon icon="mdi-email-off-outline" size="48" class="mb-2" />
              <div class="font-weight-bold">Nu există mesaje de contact</div>
              <div class="text-body-2 text-medium-emphasis mb-3">
                După ce un utilizator trimite formularul de Contact, mesajul va apărea aici.
              </div>
              <v-btn variant="tonal" :to="{ name: 'contact' }">Deschide Contact</v-btn>
            </div>
          </template>
        </v-data-table>

        <v-dialog v-model="contactDetailsDialog" max-width="780">
          <v-card v-if="selectedContactMessage" rounded="xl">
            <v-card-title class="font-weight-bold">
              Mesaj #{{ shortMessageId(selectedContactMessage.id) }}
            </v-card-title>
            <v-card-subtitle>
              {{ formatContactDate(selectedContactMessage.createdAt) }} · {{ contactStatusLabel(selectedContactMessage.status) }}
            </v-card-subtitle>

            <v-card-text>
              <v-row>
                <v-col cols="12" md="6">
                  <v-card variant="tonal" rounded="lg" class="pa-3 h-100">
                    <div class="font-weight-bold mb-2">Utilizator</div>
                    <div>{{ selectedContactMessage.name || '—' }}</div>
                    <div class="text-body-2 text-medium-emphasis">{{ selectedContactMessage.email || '—' }}</div>
                    <div class="text-caption text-medium-emphasis mt-2">
                      UID: {{ selectedContactMessage.userId || '—' }}
                    </div>
                  </v-card>
                </v-col>
                <v-col cols="12" md="6">
                  <v-card variant="tonal" rounded="lg" class="pa-3 h-100">
                    <div class="font-weight-bold mb-2">Încadrare</div>
                    <div>{{ selectedContactMessage.reason || 'Contact' }}</div>
                    <v-chip
                      class="mt-2"
                      size="small"
                      label
                      :color="contactStatusColor(selectedContactMessage.status)"
                      variant="tonal"
                    >
                      {{ contactStatusLabel(selectedContactMessage.status) }}
                    </v-chip>
                  </v-card>
                </v-col>
              </v-row>

              <v-divider class="my-4" />

              <div class="font-weight-bold mb-2">Mesaj</div>
              <v-card variant="tonal" rounded="lg" class="pa-4 message-body">
                {{ selectedContactMessage.message || '—' }}
              </v-card>

              <v-textarea
                v-model="contactAdminNote"
                label="Notă admin internă"
                variant="outlined"
                rows="3"
                class="mt-4"
                counter="500"
              />
            </v-card-text>

            <v-card-actions>
              <v-spacer />
              <v-btn variant="text" @click="contactDetailsDialog=false">Închide</v-btn>
              <v-btn color="primary" variant="flat" @click="saveContactAdminNote">
                Salvează nota
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-window-item>
    </v-window>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { listRecipes, createRecipe, updateRecipe, removeRecipe } from "../services/recipes.service";
import { listUsers } from "../services/users.service";
import { listAdminOrders, updateOrderStatus, updateOrderAdminFields } from "../services/orders.service";
import { listAdminContactMessages, updateContactMessageStatus } from "../services/contactMessages.service";
import {
  ORDER_PRIORITY_OPTIONS,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  formatMoney,
  formatOrderDate,
  formatOrderPriority,
  formatOrderStatus,
  formatPaymentMethod,
  formatPaymentStatus,
  getOrderStatusMeta,
  getPaymentStatusMeta,
  getPriorityMeta,
  shortOrderId,
} from "../utils/orderStatus";

const tab = ref("dashboard");
const error = ref("");

const recipes = ref([]);
const users = ref([]);

const headers = [
  { title: "Nume", key: "name" },
  { title: "Preț", key: "price" },
  { title: "Cal", key: "calories" },
  { title: "P", key: "protein" },
  { title: "C", key: "carbs" },
  { title: "Fibre", key: "fiber" },
  { title: "Acțiuni", key: "actions", sortable: false },
];

const userHeaders = [
  { title: "Email", key: "email" },
  { title: "Rol", key: "role" },
  { title: "UID", key: "id" },
];

const orderHeaders = [
  { title: "ID", key: "id", sortable: false },
  { title: "Creată", key: "createdAt" },
  { title: "Client", key: "customer", sortable: false },
  { title: "Livrare", key: "deliveryDate" },
  { title: "Produse", key: "items", sortable: false },
  { title: "Total", key: "total" },
  { title: "Plată", key: "paymentStatus", sortable: false },
  { title: "Status", key: "status", sortable: false },
  { title: "Acțiuni", key: "actions", sortable: false },
];

const contactMessageHeaders = [
  { title: "ID", key: "id", sortable: false },
  { title: "Creat", key: "createdAt" },
  { title: "Utilizator", key: "name", sortable: false },
  { title: "Motiv", key: "reason" },
  { title: "Status", key: "status", sortable: false },
  { title: "Acțiuni", key: "actions", sortable: false },
];

const contactStatusItems = [
  { title: "Nou", value: "NEW" },
  { title: "Citit", value: "READ" },
  { title: "Rezolvat", value: "RESOLVED" },
];

const statusItems = ORDER_STATUS_OPTIONS.map((item) => ({
  title: item.label,
  value: item.value,
}));

const paymentStatusItems = PAYMENT_STATUS_OPTIONS.map((item) => ({
  title: item.label,
  value: item.value,
}));

const priorityItems = ORDER_PRIORITY_OPTIONS.map((item) => ({
  title: item.label,
  value: item.value,
}));

const statusFilterItems = [{ title: "Toate", value: "ALL" }, ...statusItems];
const paymentStatusFilterItems = [{ title: "Toate", value: "ALL" }, ...paymentStatusItems];

const dialog = ref(false);
const editingId = ref(null);
const formError = ref("");

const form = reactive({
  name: "",
  imageUrl: "",
  description: "",
  price: 0,
  calories: 0,
  protein: 0,
  carbs: 0,
  fiber: 0,
  mealTypes: [],
  ingredients: [],
  steps: [],
  prepTime: 0,
});

const ingredientsText = ref("");
const stepsText = ref("");

const orders = ref([]);
const ordersLoading = ref(false);
const ordersError = ref("");
const orderUpdatingId = ref(null);
const detailsDialog = ref(false);
const selectedOrder = ref(null);
const orderSearch = ref("");
const orderStatusFilter = ref("ALL");
const orderPaymentFilter = ref("ALL");
const orderDateFrom = ref("");
const orderDateTo = ref("");

const orderAdminForm = reactive({
  status: "PENDING",
  paymentStatus: "UNPAID",
  priority: "NORMAL",
  deliveryWindow: "",
  adminNote: "",
});

const contactMessages = ref([]);
const contactMessagesLoading = ref(false);
const contactMessagesError = ref("");
const contactMessageUpdatingId = ref(null);
const contactDetailsDialog = ref(false);
const selectedContactMessage = ref(null);
const contactAdminNote = ref("");

const filteredAdminOrders = computed(() => {
  return orders.value.filter((order) => {
    const status = order.status || "PENDING";
    const paymentStatus = order.paymentStatus || "UNPAID";

    if (orderStatusFilter.value !== "ALL" && status !== orderStatusFilter.value) return false;
    if (orderPaymentFilter.value !== "ALL" && paymentStatus !== orderPaymentFilter.value) return false;
    if (orderDateFrom.value && String(order.deliveryDate || "") < orderDateFrom.value) return false;
    if (orderDateTo.value && String(order.deliveryDate || "") > orderDateTo.value) return false;

    const q = normalizeSearch(orderSearch.value);
    if (!q) return true;

    const searchable = [
      order.id,
      order.customer?.name,
      order.customer?.email,
      order.customer?.phone,
      order.address?.city,
      order.address?.street,
      order.address?.details,
      order.deliveryDate,
      order.status,
      order.paymentStatus,
      ...(Array.isArray(order.items) ? order.items.map((item) => item.name) : []),
    ]
      .filter(Boolean)
      .join(" ");

    return normalizeSearch(searchable).includes(q);
  });
});

const latestOrders = computed(() => orders.value.slice(0, 5));

const statusCounts = computed(() => {
  return orders.value.reduce((acc, order) => {
    const status = order.status || "PENDING";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});
});

const paymentStatusCounts = computed(() => {
  return orders.value.reduce((acc, order) => {
    const status = order.paymentStatus || "UNPAID";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});
});

const activeOrdersTotal = computed(() => {
  return orders.value
    .filter((order) => (order.status || "PENDING") !== "CANCELLED")
    .reduce((sum, order) => sum + Number(order.total || 0), 0);
});

const unpaidOrdersTotal = computed(() => {
  return orders.value
    .filter((order) => (order.paymentStatus || "UNPAID") !== "PAID" && (order.status || "PENDING") !== "CANCELLED")
    .reduce((sum, order) => sum + Number(order.total || 0), 0);
});

const todayDeliveryOrders = computed(() => {
  const today = todayIsoDate();
  return orders.value.filter((order) => order.deliveryDate === today && (order.status || "PENDING") !== "CANCELLED");
});

const unreadContactMessages = computed(() => {
  return contactMessages.value.filter((message) => (message.status || "NEW") === "NEW").length;
});

const resolvedContactMessages = computed(() => {
  return contactMessages.value.filter((message) => (message.status || "NEW") === "RESOLVED").length;
});

const dashboardCards = computed(() => [
  {
    title: "Mese în meniu",
    value: recipes.value.length,
    badge: "Catalog",
    icon: "mdi-food-fork-drink",
    color: "primary",
    hint: "Mese disponibile pentru comandă și planificare.",
  },
  {
    title: "Utilizatori",
    value: users.value.length,
    badge: "Conturi",
    icon: "mdi-account-group-outline",
    color: "info",
    hint: "Utilizatori înregistrați în aplicație.",
  },
  {
    title: "Comenzi totale",
    value: orders.value.length,
    badge: "Orders",
    icon: "mdi-receipt-text-outline",
    color: "success",
    hint: "Comenzi salvate prin checkout.",
  },
  {
    title: "Valoare activă",
    value: formatPrice(activeOrdersTotal.value),
    badge: "Mock",
    icon: "mdi-cash-multiple",
    color: "warning",
    hint: "Total comenzi neanulate, util pentru monitorizare operațională.",
  },
  {
    title: "De încasat",
    value: formatPrice(unpaidOrdersTotal.value),
    badge: "Plăți",
    icon: "mdi-credit-card-clock-outline",
    color: "error",
    hint: "Comenzi active care nu sunt marcate ca plătite.",
  },
  {
    title: "Mesaje contact",
    value: contactMessages.value.length,
    badge: unreadContactMessages.value ? `${unreadContactMessages.value} noi` : "Suport",
    icon: "mdi-email-outline",
    color: "secondary",
    hint: "Mesaje trimise din pagina Contact.",
  },
]);

const orderManagementCards = computed(() => [
  {
    title: "În așteptare",
    value: statusCounts.value.PENDING || 0,
    badge: "Confirmare",
    icon: "mdi-clock-outline",
    color: "warning",
    hint: "Comenzi care trebuie verificate.",
  },
  {
    title: "În pregătire",
    value: statusCounts.value.PREPARING || 0,
    badge: "Bucătărie",
    icon: "mdi-chef-hat",
    color: "primary",
    hint: "Comenzi aflate în procesare.",
  },
  {
    title: "Livrări azi",
    value: todayDeliveryOrders.value.length,
    badge: todayIsoDate(),
    icon: "mdi-truck-delivery-outline",
    color: "info",
    hint: "Comenzi active cu livrare astăzi.",
  },
  {
    title: "Plăți neîncasate",
    value: paymentStatusCounts.value.UNPAID || 0,
    badge: formatPrice(unpaidOrdersTotal.value),
    icon: "mdi-cash-clock",
    color: "error",
    hint: "Comenzi active nemarcate ca plătite.",
  },
]);

function formatPrice(value) {
  return formatMoney(value);
}

function statusLabel(status) {
  return formatOrderStatus(status);
}

function paymentStatusLabel(status) {
  return formatPaymentStatus(status);
}

function paymentStatusColor(status) {
  return getPaymentStatusMeta(status).color;
}

function priorityLabel(priority) {
  return formatOrderPriority(priority);
}

function priorityColor(priority) {
  return getPriorityMeta(priority).color;
}

function resetForm() {
  editingId.value = null;
  formError.value = "";

  form.name = "";
  form.imageUrl = "";
  form.description = "";
  form.price = 0;
  form.calories = 0;
  form.protein = 0;
  form.carbs = 0;
  form.fiber = 0;
  form.mealTypes = [];
  ingredientsText.value = "";
  stepsText.value = "";
  form.prepTime = 0;
}

function openCreate() {
  resetForm();
  dialog.value = true;
}

function openEdit(item) {
  resetForm();
  editingId.value = item.id;

  form.name = item.name || "";
  form.imageUrl = item.imageUrl || "";
  form.description = item.description || "";
  form.price = Number(item.price ?? 0);
  form.calories = Number(item.calories ?? 0);
  form.protein = Number(item.protein ?? 0);
  form.carbs = Number(item.carbs ?? 0);
  form.fiber = Number(item.fiber ?? 0);
  form.mealTypes = Array.isArray(item.mealTypes) ? [...item.mealTypes] : [];
  form.prepTime = Number(item.prepTime ?? 0);

  ingredientsText.value = (item.ingredients || []).join("\n");
  stepsText.value = (item.steps || []).join("\n");

  dialog.value = true;
}

function validate() {
  if (!form.name || form.name.trim().length < 2) return "Numele este obligatoriu (minim 2 caractere).";
  if (!form.description.trim().length) return "Descrierea este obligatorie.";
  if (!form.mealTypes.length) return "Alege cel puțin o încadrare: mic dejun, prânz sau cină.";
  if (Number(form.price) < 0) return "Prețul nu poate fi negativ.";
  if (Number(form.calories) < 0) return "Caloriile nu pot fi negative.";
  if (Number(form.protein) < 0 || Number(form.carbs) < 0 || Number(form.fiber) < 0) {
    return "Valorile nutriționale nu pot fi negative.";
  }
  return "";
}

async function saveRecipe() {
  formError.value = validate();
  if (formError.value) return;

  const payload = {
    name: form.name.trim(),
    imageUrl: form.imageUrl.trim(),
    description: form.description.trim(),
    price: Number(form.price ?? 0),
    calories: Number(form.calories ?? 0),
    protein: Number(form.protein ?? 0),
    carbs: Number(form.carbs ?? 0),
    fiber: Number(form.fiber ?? 0),
    mealTypes: [...form.mealTypes],
    ingredients: ingredientsText.value.split("\n").map(s => s.trim()).filter(Boolean),
    steps: stepsText.value.split("\n").map(s => s.trim()).filter(Boolean),
    prepTime: Number(form.prepTime ?? 0),
  };

  try {
    if (editingId.value) await updateRecipe(editingId.value, payload);
    else await createRecipe(payload);

    dialog.value = false;
    await loadData();
  } catch (e) {
    formError.value = e?.message || "Eroare la salvare.";
  }
}

async function del(item) {
  if (!confirm(`Ștergi masa "${item.name}"?`)) return;
  try {
    await removeRecipe(item.id);
    await loadData();
  } catch (e) {
    error.value = e?.message || "Eroare la ștergere.";
  }
}

async function loadData() {
  error.value = "";
  recipes.value = await listRecipes("createdAt", "desc");
  users.value = await listUsers();
}

function normalizeSearch(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function todayIsoDate() {
  const date = new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function resetOrderFilters() {
  orderSearch.value = "";
  orderStatusFilter.value = "ALL";
  orderPaymentFilter.value = "ALL";
  orderDateFrom.value = "";
  orderDateTo.value = "";
}

function formatItemsCount(items) {
  if (!Array.isArray(items) || items.length === 0) return "0 produse";
  const total = items.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
  return total === 1 ? "1 produs" : `${total} produse`;
}

function summarizeOrderTypes(items) {
  if (!Array.isArray(items) || items.length === 0) return "—";
  const meals = items.filter((item) => (item.type || "meal") === "meal").length;
  const plans = items.filter((item) => item.type === "plan").length;
  const parts = [];
  if (meals) parts.push(`${meals} mese`);
  if (plans) parts.push(`${plans} planuri`);
  return parts.join(" · ") || "—";
}

function formatAddress(address) {
  if (!address) return "—";
  const parts = [address.city, address.street, address.details].filter(Boolean);
  return parts.length ? parts.join(", ") : "—";
}

function paymentLabel(value) {
  return formatPaymentMethod(value);
}

function statusChipColor(status) {
  return getOrderStatusMeta(status).color;
}

function openOrderDetails(order) {
  selectedOrder.value = order;
  orderAdminForm.status = order.status || "PENDING";
  orderAdminForm.paymentStatus = order.paymentStatus || "UNPAID";
  orderAdminForm.priority = order.priority || "NORMAL";
  orderAdminForm.deliveryWindow = order.deliveryWindow || "";
  orderAdminForm.adminNote = order.adminNote || "";
  detailsDialog.value = true;
}

async function loadOrders() {
  ordersLoading.value = true;
  ordersError.value = "";

  try {
    const data = await listAdminOrders({ limit: 250 });
    orders.value = Array.isArray(data) ? data : [];
  } catch (e) {
    ordersError.value = e?.message || "Nu s-au putut încărca comenzile.";
    orders.value = [];
  } finally {
    ordersLoading.value = false;
  }
}

function updateOrderInState(updated) {
  orders.value = orders.value.map((item) =>
    item.id === updated.id ? { ...item, ...updated } : item
  );

  if (selectedOrder.value?.id === updated.id) {
    selectedOrder.value = { ...selectedOrder.value, ...updated };
    orderAdminForm.status = selectedOrder.value.status || "PENDING";
    orderAdminForm.paymentStatus = selectedOrder.value.paymentStatus || "UNPAID";
    orderAdminForm.priority = selectedOrder.value.priority || "NORMAL";
    orderAdminForm.deliveryWindow = selectedOrder.value.deliveryWindow || "";
    orderAdminForm.adminNote = selectedOrder.value.adminNote || "";
  }
}

async function changeOrderStatus(order, status) {
  if (!order?.id || !status || order.status === status) return;

  orderUpdatingId.value = order.id;
  ordersError.value = "";

  try {
    const updated = await updateOrderStatus(order.id, status);
    updateOrderInState(updated);
  } catch (e) {
    ordersError.value = e?.message || "Nu s-a putut actualiza statusul comenzii.";
  } finally {
    orderUpdatingId.value = null;
  }
}

async function changePaymentStatus(order, paymentStatus) {
  if (!order?.id || !paymentStatus || (order.paymentStatus || "UNPAID") === paymentStatus) return;
  await quickUpdateOrder(order, { paymentStatus });
}

async function quickUpdateOrder(order, payload) {
  if (!order?.id) return;

  orderUpdatingId.value = order.id;
  ordersError.value = "";

  try {
    const updated = await updateOrderAdminFields(order.id, payload);
    updateOrderInState(updated);
  } catch (e) {
    ordersError.value = e?.message || "Nu s-a putut actualiza comanda.";
  } finally {
    orderUpdatingId.value = null;
  }
}

async function quickUpdateSelected(payload) {
  if (!selectedOrder.value) return;
  await quickUpdateOrder(selectedOrder.value, payload);
}

async function saveOrderAdminFields() {
  if (!selectedOrder.value?.id) return;

  orderUpdatingId.value = selectedOrder.value.id;
  ordersError.value = "";

  try {
    const updated = await updateOrderAdminFields(selectedOrder.value.id, {
      status: orderAdminForm.status,
      paymentStatus: orderAdminForm.paymentStatus,
      priority: orderAdminForm.priority,
      deliveryWindow: orderAdminForm.deliveryWindow,
      adminNote: orderAdminForm.adminNote,
    });
    updateOrderInState(updated);
  } catch (e) {
    ordersError.value = e?.message || "Nu s-au putut salva modificările comenzii.";
  } finally {
    orderUpdatingId.value = null;
  }
}

function removeCsvDiacritics(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ă/g, "a")
    .replace(/Ă/g, "A")
    .replace(/â/g, "a")
    .replace(/Â/g, "A")
    .replace(/î/g, "i")
    .replace(/Î/g, "I")
    .replace(/ș/g, "s")
    .replace(/Ș/g, "S")
    .replace(/ş/g, "s")
    .replace(/Ş/g, "S")
    .replace(/ț/g, "t")
    .replace(/Ț/g, "T")
    .replace(/ţ/g, "t")
    .replace(/Ţ/g, "T");
}

function escapeCsv(value) {
  const text = removeCsvDiacritics(value)
    .replace(/\r?\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return `"${text.replace(/"/g, '""')}"`;
}

function csvPhoneValue(value) {
  const phone = String(value ?? "")
    .replace(/\s+/g, "")
    .trim();

  // Fortam Excel sa trateze telefonul ca text, ca sa pastreze 0-ul initial.
  return phone ? `="${phone.replace(/"/g, '""')}"` : "";
}

function exportAdminOrdersCsv() {
  const separator = ";";
  const rows = [
    ["ID", "Creata", "Client", "Email", "Telefon", "Livrare", "Interval", "Total", "Status", "Status plata", "Metoda plata", "Produse"],
    ...filteredAdminOrders.value.map((order) => [
      order.id,
      formatOrderDate(order.createdAt),
      order.customer?.name || "",
      order.customer?.email || "",
      csvPhoneValue(order.customer?.phone || ""),
      order.deliveryDate || "",
      order.deliveryWindow || "",
      Number(order.total || 0).toFixed(2),
      statusLabel(order.status),
      paymentStatusLabel(order.paymentStatus),
      paymentLabel(order.paymentMethod),
      (order.items || []).map((item) => `${item.name} x${item.quantity || 1}`).join(" | "),
    ]),
  ];

  // Linia sep=; ii spune explicit Excel-ului sa imparta CSV-ul pe coloane cu separatorul ;.
  // CRLF ajuta Excel sa citeasca randurile corect pe Windows.
  const csv = [
    "sep=;",
    ...rows.map((row) => row.map(escapeCsv).join(separator)),
  ].join("\r\n");

  const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `calendiet-comenzi-${todayIsoDate()}-excel.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function contactStatusLabel(status) {
  const normalized = status || "NEW";
  return contactStatusItems.find((item) => item.value === normalized)?.title || normalized;
}

function contactStatusColor(status) {
  const normalized = status || "NEW";
  if (normalized === "RESOLVED") return "success";
  if (normalized === "READ") return "info";
  return "warning";
}

function shortMessageId(id) {
  return String(id || "").slice(-6).toUpperCase();
}

function formatContactDate(value) {
  return formatOrderDate(value);
}

function openContactMessageDetails(message) {
  selectedContactMessage.value = message;
  contactAdminNote.value = message.adminNote || "";
  contactDetailsDialog.value = true;

  if ((message.status || "NEW") === "NEW") {
    changeContactMessageStatus(message, "READ");
  }
}

async function loadContactMessages() {
  contactMessagesLoading.value = true;
  contactMessagesError.value = "";

  try {
    const data = await listAdminContactMessages();
    contactMessages.value = Array.isArray(data) ? data : [];
  } catch (e) {
    contactMessagesError.value = e?.message || "Nu s-au putut încărca mesajele de contact.";
    contactMessages.value = [];
  } finally {
    contactMessagesLoading.value = false;
  }
}

async function changeContactMessageStatus(message, status) {
  if (!message?.id || !status || message.status === status) return;

  contactMessageUpdatingId.value = message.id;
  contactMessagesError.value = "";

  try {
    const updated = await updateContactMessageStatus(message.id, status, message.adminNote || "");
    contactMessages.value = contactMessages.value.map((item) =>
      item.id === message.id ? { ...item, ...updated } : item
    );

    if (selectedContactMessage.value?.id === message.id) {
      selectedContactMessage.value = { ...selectedContactMessage.value, ...updated };
    }
  } catch (e) {
    contactMessagesError.value = e?.message || "Nu s-a putut actualiza statusul mesajului.";
  } finally {
    contactMessageUpdatingId.value = null;
  }
}

async function saveContactAdminNote() {
  if (!selectedContactMessage.value?.id) return;
  const updated = await updateContactMessageStatus(
    selectedContactMessage.value.id,
    selectedContactMessage.value.status || "READ",
    contactAdminNote.value
  );

  contactMessages.value = contactMessages.value.map((item) =>
    item.id === updated.id ? { ...item, ...updated } : item
  );
  selectedContactMessage.value = { ...selectedContactMessage.value, ...updated };
}

async function refreshAll() {
  try {
    await loadData();
  } catch (e) {
    error.value = e?.message || "Eroare la încărcarea datelor admin.";
  }

  await loadOrders();
  await loadContactMessages();
}

onMounted(refreshAll);
</script>

<style scoped>
.message-body {
  white-space: pre-wrap;
}
</style>
