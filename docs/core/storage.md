# ☁️ RECURSO CORE: STORAGE E UPLOADS

## Localização no Código: `src/core/storage/`

### Descrição
Provê a abstração para salvamento e deleção de arquivos da aplicação utilizando o padrão **Strategy Pattern**.

### Principais Funcionalidades
- **StorageProvider (Interface):** Contrato neutro contendo os métodos `upload()`, `delete()` e `getSignedUrl()`.
- **LocalStorageProvider:** Salva arquivos no disco local (`STORAGE_LOCAL_PATH`).
- **GcpStorageProvider:** Envia arquivos diretamente para o bucket no Google Cloud Storage.
- **Injeção Dinâmica:** A escolha da classe concreta é definida pela variável de ambiente `STORAGE_DRIVER`.
