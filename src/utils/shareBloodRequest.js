export async function shareBloodRequest(
  donor,
  { browserNavigator = globalThis.navigator, pageUrl = globalThis.location?.href ?? "" } = {},
) {
  const shareData = {
    title: "Urgent Blood Need - Hema Network",
    text: `Looking for ${donor.bloodGroup} blood donor in ${donor.city}. Connect via Hema Community Blood Network:`,
    url: pageUrl,
  };

  if (typeof browserNavigator?.share === "function") {
    try {
      if (typeof browserNavigator.canShare !== "function" || browserNavigator.canShare(shareData)) {
        await browserNavigator.share(shareData);
        return { type: "native" };
      }
    } catch (error) {
      if (error?.name === "AbortError") return { type: "cancelled" };
    }
  }

  const message = `${shareData.text} ${shareData.url}`;
  const whatsapp = new URL("https://wa.me/");
  whatsapp.searchParams.set("text", message);

  const x = new URL("https://x.com/intent/tweet");
  x.searchParams.set("text", shareData.text);
  x.searchParams.set("url", shareData.url);

  return {
    type: "fallback",
    urls: { whatsapp: whatsapp.toString(), x: x.toString() },
  };
}
