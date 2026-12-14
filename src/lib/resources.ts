import type { CategoryKind, Filter } from "./content";

/** Tipos de campo que o editor genérico do painel sabe mostrar. */
export type FieldType =
  | "text"
  | "textarea"
  | "longtext"
  | "number"
  | "price"
  | "boolean"
  | "date"
  | "datetime"
  | "image"
  | "images"
  | "audio"
  | "file"
  | "song"
  | "category"
  | "color"
  | "tags"
  | "url";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  placeholder?: string;
  /** Para type "category". */
  categoryKind?: CategoryKind;
  /** Para type "audio": coluna onde gravar a duração. */
  durationField?: string;
  /** Ocupa a linha inteira. */
  wide?: boolean;
};

export type Resource = {
  key: string;
  table: string;
  title: string;
  singular: string;
  /** Campo usado como nome na lista. */
  titleField: string;
  /** Campo de onde nasce o slug (link). */
  slugFrom: string;
  /** Campo de imagem para a miniatura da lista. */
  thumbField?: string;
  /** Texto curto embaixo do nome na lista. */
  subtitle?: (row: Record<string, unknown>) => string;
  orderBy: string;
  ascending?: boolean;
  /** Ordem manual (arrastar/setas) usando esta coluna. */
  sortColumn?: string;
  /** Filtro fixo (ex.: categorias só de música). */
  fixed?: Filter;
  hasPublish?: boolean;
  /** Pasta no bucket de arquivos. */
  folder: string;
  /** Endereço público do item (para o botão "Ver no site"). */
  publicPath?: (slug: string) => string;
  fields: Field[];
};

const money = (v: unknown) =>
  typeof v === "number"
    ? (v / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    : "Sem preço";

const dateText = (v: unknown) =>
  typeof v === "string" && v
    ? new Date(v.length === 10 ? `${v}T12:00:00` : v).toLocaleDateString("pt-BR")
    : "Sem data";

function categoryResource(
  key: string,
  kind: CategoryKind,
  title: string,
  publicPath?: (slug: string) => string,
): Resource {
  return {
    key,
    table: "categories",
    title,
    singular: "Categoria",
    titleField: "name",
    slugFrom: "name",
    thumbField: "cover_path",
    orderBy: "sort_order",
    ascending: true,
    sortColumn: "sort_order",
    fixed: { kind },
    folder: `categories/${kind}`,
    ...(publicPath ? { publicPath } : {}),
    fields: [
      { name: "name", label: "Nome", type: "text", required: true, wide: true },
      { name: "description", label: "Descrição", type: "textarea", wide: true },
      { name: "color", label: "Cor do cartão", type: "color", help: "Usada nos cartões coloridos do site." },
      { name: "cover_path", label: "Imagem (opcional)", type: "image" },
    ],
  };
}

export const RESOURCES: Record<string, Resource> = {
  "categorias-musica": categoryResource(
    "categorias-musica",
    "music",
    "Categorias de música",
    (slug) => `/c/${slug}`,
  ),
  produtos: {
    key: "produtos",
    table: "products",
    title: "Recomendo (produtos)",
    singular: "Produto",
    titleField: "name",
    slugFrom: "name",
    thumbField: "image_paths",
    subtitle: (r) => money(r["price_cents"]),
    orderBy: "sort_order",
    ascending: true,
    sortColumn: "sort_order",
    hasPublish: true,
    folder: "products",
    publicPath: (slug) => `/recomendo/${slug}`,
    fields: [
      { name: "name", label: "Nome do produto", type: "text", required: true, wide: true },
      { name: "price_cents", label: "Preço", type: "price", placeholder: "49,90" },
      { name: "category_id", label: "Categoria", type: "category", categoryKind: "product" },
      { name: "stock", label: "Estoque (opcional)", type: "number" },
      {
        name: "buy_url",
        label: "Link de indicação ou afiliado",
        type: "url",
        placeholder: "https://hotmart.com/... ou https://wa.me/55...",
        help: "Produto de outra pessoa (afiliado) ou compra por WhatsApp: o botão leva para este link. Deixe vazio se for vender direto por Pix.",
      },
      { name: "sell_direct", label: "Vender direto por Pix (entrega automática)", type: "boolean", help: "Marque, coloque o preço e envie o arquivo abaixo. Quem pagar o Pix baixa o arquivo na hora." },
      { name: "file_path", label: "Arquivo para entregar depois do Pix", type: "file", wide: true, help: "PDF, ebook, ZIP... só aparece para quem pagou." },
      { name: "image_paths", label: "Fotos", type: "images", wide: true, help: "A primeira foto é a capa." },
      { name: "description", label: "Descrição", type: "longtext", wide: true },
    ],
  },
  "categorias-produto": categoryResource(
    "categorias-produto",
    "product",
    "Categorias de produtos",
  ),
  devocional: {
    key: "devocional",
    table: "devotionals",
    title: "Devocional",
    singular: "Devocional",
    titleField: "title",
    slugFrom: "title",
    thumbField: "cover_path",
    subtitle: (r) => dateText(r["publish_date"]),
    orderBy: "publish_date",
    ascending: false,
    hasPublish: true,
    folder: "devotionals",
    publicPath: (slug) => `/devocional/${slug}`,
    fields: [
      { name: "title", label: "Título", type: "text", required: true, wide: true },
      { name: "publish_date", label: "Data", type: "date" },
      { name: "song_id", label: "Música ligada (opcional)", type: "song" },
      { name: "verse_text", label: "Versículo", type: "textarea", wide: true },
      { name: "verse_reference", label: "Referência", type: "text", placeholder: "Salmos 46:10" },
      { name: "cover_path", label: "Imagem", type: "image" },
      { name: "body", label: "Mensagem", type: "longtext", wide: true },
    ],
  },
  blog: {
    key: "blog",
    table: "posts",
    title: "Blog",
    singular: "Artigo",
    titleField: "title",
    slugFrom: "title",
    thumbField: "cover_path",
    subtitle: (r) => dateText(r["published_at"]),
    orderBy: "created_at",
    ascending: false,
    hasPublish: true,
    folder: "posts",
    publicPath: (slug) => `/blog/${slug}`,
    fields: [
      { name: "title", label: "Título", type: "text", required: true, wide: true },
      { name: "excerpt", label: "Resumo", type: "textarea", wide: true },
      { name: "category_id", label: "Categoria", type: "category", categoryKind: "post" },
      { name: "published_at", label: "Data de publicação", type: "datetime" },
      { name: "cover_path", label: "Imagem de capa", type: "image" },
      { name: "tags", label: "Tags", type: "tags", placeholder: "fé, família, oração" },
      { name: "body", label: "Texto", type: "longtext", wide: true },
    ],
  },
  "categorias-blog": categoryResource("categorias-blog", "post", "Categorias do blog"),
  podcast: {
    key: "podcast",
    table: "podcast_episodes",
    title: "Podcast",
    singular: "Episódio",
    titleField: "title",
    slugFrom: "title",
    thumbField: "cover_path",
    subtitle: (r) => (r["episode_number"] != null ? `Episódio ${String(r["episode_number"])}` : "Episódio"),
    orderBy: "created_at",
    ascending: false,
    hasPublish: true,
    folder: "podcast",
    publicPath: () => `/podcast`,
    fields: [
      { name: "title", label: "Título", type: "text", required: true, wide: true },
      { name: "episode_number", label: "Número do episódio", type: "number" },
      { name: "published_at", label: "Data", type: "datetime" },
      {
        name: "audio_path",
        label: "Áudio (MP3)",
        type: "audio",
        durationField: "duration_seconds",
        wide: true,
      },
      { name: "cover_path", label: "Capa", type: "image" },
      { name: "song_id", label: "Música ligada (opcional)", type: "song" },
      { name: "description", label: "Descrição", type: "longtext", wide: true },
    ],
  },
};
