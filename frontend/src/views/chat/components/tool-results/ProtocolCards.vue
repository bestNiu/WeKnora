<template>
  <div class="protocol-cards-display">
    <div v-if="data.filters" class="protocol-cards-filters">
      {{ $t('chat.protocolCards.filters') }}: {{ data.filters }}
    </div>

    <div v-if="data.cards && data.cards.length > 0" class="protocol-cards-table-container">
      <table class="protocol-cards-table">
        <thead>
          <tr>
            <th>{{ $t('chat.protocolCards.drug') }}</th>
            <th>{{ $t('chat.protocolCards.target') }}</th>
            <th>{{ $t('chat.protocolCards.indication') }}</th>
            <th>{{ $t('chat.protocolCards.phase') }}</th>
            <th>{{ $t('chat.protocolCards.sampleSize') }}</th>
            <th>{{ $t('chat.protocolCards.centers') }}</th>
            <th>{{ $t('chat.protocolCards.primaryEndpoint') }}</th>
            <th>{{ $t('chat.protocolCards.version') }}</th>
            <th>{{ $t('chat.protocolCards.docType') }}</th>
            <th>{{ $t('chat.protocolCards.title') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="card in data.cards" :key="card.knowledge_id">
            <td>{{ card.drug || '—' }}</td>
            <td>{{ card.target || '—' }}</td>
            <td>{{ card.indication || '—' }}</td>
            <td>{{ card.phase || '—' }}</td>
            <td>{{ card.sample_size || card.sample_size_text || '—' }}</td>
            <td>{{ card.centers || '—' }}</td>
            <td>{{ card.primary_endpoint || '—' }}</td>
            <td>{{ card.version || '—' }}</td>
            <td>{{ card.doc_type || '—' }}</td>
            <td :title="card.folder">{{ card.title || card.knowledge_id }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="protocol-cards-empty">
      {{ $t('chat.protocolCards.empty') }}
    </div>

    <div v-if="data.without_card > 0" class="protocol-cards-missing">
      {{ $t('chat.protocolCards.withoutCard', { count: data.without_card }) }}
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ProtocolCardsData } from '@/types/tool-results';

interface Props {
  data: ProtocolCardsData;
}

defineProps<Props>();
</script>

<style scoped>
.protocol-cards-display {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.protocol-cards-filters {
  font-size: 12px;
  opacity: 0.7;
}

.protocol-cards-table-container {
  overflow-x: auto;
}

.protocol-cards-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.protocol-cards-table th,
.protocol-cards-table td {
  border-bottom: 1px solid var(--border-color, rgba(127, 127, 127, 0.2));
  padding: 6px 8px;
  text-align: left;
  vertical-align: top;
  white-space: nowrap;
}

.protocol-cards-table td:last-child {
  white-space: normal;
  min-width: 220px;
}

.protocol-cards-empty,
.protocol-cards-missing {
  font-size: 12px;
  opacity: 0.75;
}
</style>
