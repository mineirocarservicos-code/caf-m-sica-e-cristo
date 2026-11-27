/** Descobre o canal de compra pelo link cadastrado no produto, para o botão dizer exatamente o que acontece. */
export function buyChannel(url: string | null | undefined): { label: string; hint: string } | null {
  if (!url) return null;
  const u = url.toLowerCase();
  if (u.includes("wa.me") || u.includes("whatsapp")) {
    return { label: "Comprar pelo WhatsApp", hint: "Abre uma conversa no WhatsApp para combinar a compra." };
  }
  if (u.includes("mercadopago") || u.includes("mpago.la")) {
    return { label: "Comprar no Mercado Pago", hint: "Você será levado ao pagamento seguro do Mercado Pago." };
  }
  if (u.includes("mercadolivre") || u.includes("mercadolibre")) {
    return { label: "Comprar no Mercado Livre", hint: "Abre o anúncio no Mercado Livre." };
  }
  if (u.includes("shopee")) return { label: "Comprar na Shopee", hint: "Abre o produto na Shopee." };
  if (u.includes("amazon")) return { label: "Comprar na Amazon", hint: "Abre o produto na Amazon." };
  if (u.includes("instagram")) return { label: "Comprar pelo Instagram", hint: "Abre o Instagram para falar sobre a compra." };
  return { label: "Ir para a compra", hint: "Abre a página onde a compra é finalizada." };
}
