/*
 * Vista previa personalizada de Decap CMS para «Contenido de la clínica»
 * (archivo «Información general», name: clinic).
 *
 * Decap CMS expone globalmente `window.h` (React.createElement) y
 * `window.createClass`; este archivo no usa JSX porque admin/ se publica
 * tal cual dentro de dist/ sin paso de compilación.
 */
(function () {
  "use strict";

  var CMS = window.CMS;
  var h = window.h;
  var createClass = window.createClass;

  if (!CMS || typeof CMS.registerPreviewTemplate !== "function") return;
  if (typeof h !== "function" || typeof createClass !== "function") return;

  CMS.registerPreviewStyle("/admin/preview.css");

  function text(value) {
    return typeof value === "string" && value.trim() ? value.trim() : "";
  }

  function entryData(entry) {
    try {
      if (entry && typeof entry.toJS === "function") {
        var raw = entry.toJS();
        if (raw && raw.data && typeof raw.data === "object") return raw.data;
        if (raw && typeof raw === "object") return raw;
      }
    } catch (error) {
      /* entrada no convertible: se usan los placeholders */
    }
    return {};
  }

  function asObject(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  }

  function asList(value) {
    return Array.isArray(value) ? value : [];
  }

  function httpsUrl(value) {
    var url = text(value);
    if (!url) return null;
    try {
      var parsed = new URL(url);
      return parsed.protocol === "https:" ? parsed.href : null;
    } catch (error) {
      return null;
    }
  }

  function httpUrl(value) {
    var url = text(value);
    if (!url) return null;
    try {
      var parsed = new URL(url);
      return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : null;
    } catch (error) {
      return null;
    }
  }

  function telUrl(value) {
    var raw = text(value).replace(/[^\d+]/g, "");
    return raw ? "tel:" + raw : null;
  }

  function whatsappUrl(value) {
    var digits = text(value).replace(/\D/g, "");
    return digits ? "https://wa.me/" + digits : null;
  }

  function initials(name) {
    var words = text(name).split(/\s+/).filter(Boolean);
    return words
      .slice(0, 2)
      .map(function (word) {
        return word.charAt(0).toUpperCase();
      })
      .join("");
  }

  /* Imagen resuelta con getAsset: acepta string o Promise<string>. */
  var AssetImg = createClass({
    getInitialState: function () {
      return { src: null, failed: false, pending: false };
    },
    componentDidMount: function () {
      this.resolveAsset();
    },
    componentDidUpdate: function (prevProps) {
      if (prevProps.path !== this.props.path || prevProps.getAsset !== this.props.getAsset) {
        this.resolveAsset();
      }
    },
    resolveAsset: function () {
      var self = this;
      var path = this.props.path;
      if (!path || typeof this.props.getAsset !== "function") {
        this.setState({ src: null, failed: false, pending: false });
        return;
      }
      var resolved;
      try {
        resolved = this.props.getAsset(path);
      } catch (error) {
        this.setState({ src: null, failed: true, pending: false });
        return;
      }
      if (resolved && typeof resolved.then === "function") {
        this.setState({ pending: true });
        resolved
          .then(function (value) {
            self.setState({ src: value ? String(value) : null, failed: !value, pending: false });
          })
          .catch(function () {
            self.setState({ src: null, failed: true, pending: false });
          });
      } else {
        this.setState({ src: resolved ? String(resolved) : null, failed: !resolved, pending: false });
      }
    },
    handleError: function () {
      this.setState({ failed: true });
    },
    render: function () {
      var props = this.props;
      var state = this.state;
      var className = "dc-clinic-preview__img" + (props.className ? " " + props.className : "");
      if (!state.src || state.failed) {
        return h(
          "div",
          { className: className + " dc-clinic-preview__img--placeholder", role: "img", "aria-label": props.alt || "Imagen no disponible" },
          h("span", { className: "dc-clinic-preview__img-placeholder-text" }, props.placeholder || "Sin imagen")
        );
      }
      return h("img", {
        className: className,
        src: state.src,
        alt: props.alt || "",
        loading: "lazy",
        onError: this.handleError
      });
    }
  });

  function Field(props) {
    var value = text(props.value);
    if (!value) {
      return h("span", { className: "dc-clinic-preview__empty" }, props.placeholder || "—");
    }
    return h("span", null, value);
  }

  function Section(props) {
    return h(
      "section",
      { className: "dc-clinic-preview__section" },
      h("h2", { className: "dc-clinic-preview__section-title" }, props.title),
      h("div", { className: "dc-clinic-preview__section-body" }, props.children)
    );
  }

  var ClinicPreview = createClass({
    render: function () {
      var props = this.props || {};
      var data = entryData(props.entry);
      var images = asObject(data.images);
      var content = asObject(data.content);
      var hours = asObject(data.hours);
      var social = asObject(data.social);
      var seo = asObject(data.seo);
      var getAsset = typeof props.getAsset === "function" ? props.getAsset : null;

      var name = text(data.name) || "Dental Cabanillas";
      var city = text(data.city);
      var country = text(data.country);
      var locationLine = [city, country].filter(Boolean).join(", ");
      var audience = text(data.audience);

      var phoneDisplay = text(data.phoneDisplay);
      var phoneHref = telUrl(data.phoneRaw || data.phoneDisplay);
      var whatsappHref = whatsappUrl(data.whatsappNumber);
      var mapsHref = httpUrl(data.mapsUrl);

      var facebook = httpsUrl(social.facebook);
      var instagram = httpsUrl(social.instagram);
      var tiktok = httpsUrl(social.tiktok);
      var socialLinks = [];
      if (facebook) socialLinks.push({ label: "Facebook", href: facebook });
      if (instagram) socialLinks.push({ label: "Instagram", href: instagram });
      if (tiktok) socialLinks.push({ label: "TikTok", href: tiktok });

      var benefits = asList(content.benefits);
      var stats = asList(content.aboutStats);

      var logoHeader = text(images.logoNavbar) || text(images.logo);
      var logoVariants = [
        { key: "logo", label: "Principal", path: images.logo, dark: false },
        { key: "logoWhite", label: "Footer (blanco)", path: images.logoWhite, dark: true },
        { key: "logoNavbar", label: "Barra de navegación", path: images.logoNavbar, dark: false },
        { key: "logoText", label: "Portada con texto", path: images.logoText, dark: false },
        { key: "logoTooth", label: "Variante dentada", path: images.logoTooth, dark: false }
      ];

      var photos = [
        { key: "heroReceptionWide", label: "Recepción (amplia)", path: images.heroReceptionWide },
        { key: "heroReceptionClose", label: "Recepción (cercana)", path: images.heroReceptionClose },
        { key: "aboutRoom", label: "Área de consultoría", path: images.aboutRoom },
        { key: "teamGroupClinic", label: "Equipo en la clínica", path: images.teamGroupClinic },
        { key: "teamGroupEvent", label: "Equipo en evento", path: images.teamGroupEvent },
        { key: "teamGroupFront", label: "Equipo en la entrada", path: images.teamGroupFront },
        { key: "mapImage", label: "Imagen del mapa", path: images.mapImage }
      ];

      function asset(path, alt, className, placeholder) {
        return h(AssetImg, {
          getAsset: getAsset,
          path: path,
          alt: alt,
          className: className,
          placeholder: placeholder
        });
      }

      function contactCard(icon, label, value, href, external) {
        var valueNode = href
          ? h("a", { className: "dc-clinic-preview__contact-link", href: href, target: external ? "_blank" : undefined, rel: external ? "noopener noreferrer" : undefined }, value)
          : h(Field, { value: value });
        return h(
          "div",
          { className: "dc-clinic-preview__contact-card", key: label },
          h("span", { className: "dc-clinic-preview__contact-icon", "aria-hidden": "true" }, icon),
          h("span", { className: "dc-clinic-preview__contact-label" }, label),
          h("span", { className: "dc-clinic-preview__contact-value" }, valueNode)
        );
      }

      var children = [];

      /* A. Cabecera */
      children.push(
        h(
          "header",
          { className: "dc-clinic-preview__header", key: "header" },
          h(
            "div",
            { className: "dc-clinic-preview__header-inner" },
            h(
              "div",
              { className: "dc-clinic-preview__brand" },
              logoHeader
                ? asset(logoHeader, "Logotipo de " + name, "dc-clinic-preview__logo", "Logotipo")
                : h("div", { className: "dc-clinic-preview__logo-placeholder", role: "img", "aria-label": "Logotipo no disponible" }, initials(name) || "DC"),
              h(
                "div",
                null,
                h("p", { className: "dc-clinic-preview__clinic-name" }, name),
                locationLine
                  ? h("p", { className: "dc-clinic-preview__clinic-location" }, locationLine)
                  : h("p", { className: "dc-clinic-preview__clinic-location dc-clinic-preview__empty" }, "Ciudad y país no definidos")
              )
            ),
            h("span", { className: "dc-clinic-preview__badge" }, "Vista previa")
          )
        )
      );

      /* B. Contacto rápido */
      children.push(
        h(
          Section,
          { key: "contact", title: "Contacto rápido" },
          h(
            "div",
            { className: "dc-clinic-preview__contact-grid" },
            contactCard("✆", "Teléfono", phoneDisplay || "Sin teléfono", phoneHref, false),
            contactCard("◍", "WhatsApp", whatsappHref ? "Abrir chat de WhatsApp" : "Sin número de WhatsApp", whatsappHref, true),
            contactCard("⌖", "Google Maps", mapsHref ? "Abrir ubicación en Maps" : "Sin enlace de Maps", mapsHref, true)
          )
        )
      );

      /* C. Ubicación */
      children.push(
        h(
          Section,
          { key: "location", title: "Ubicación" },
          h(
            "div",
            { className: "dc-clinic-preview__location" },
            h(
              "div",
              { className: "dc-clinic-preview__location-info" },
              h("p", { className: "dc-clinic-preview__location-address" }, h(Field, { value: data.address, placeholder: "Dirección no definida" })),
              locationLine
                ? h("p", { className: "dc-clinic-preview__location-city" }, locationLine)
                : null,
              audience ? h("p", { className: "dc-clinic-preview__location-audience" }, "Atención para " + audience) : null,
              mapsHref
                ? h("a", { className: "dc-clinic-preview__button", href: mapsHref, target: "_blank", rel: "noopener noreferrer" }, "Cómo llegar")
                : null
            ),
            h(
              "div",
              { className: "dc-clinic-preview__location-map" },
              asset(images.mapImage, "Mapa de " + name, "dc-clinic-preview__map-img", "Mapa no disponible")
            )
          )
        )
      );

      /* D. Horarios */
      children.push(
        h(
          Section,
          { key: "hours", title: "Horarios" },
          h(
            "dl",
            { className: "dc-clinic-preview__hours" },
            h("dt", null, "Días de atención"),
            h("dd", null, h(Field, { value: hours.days, placeholder: "No definido" })),
            h("dt", null, "Horario de mañana"),
            h("dd", null, h(Field, { value: hours.morning, placeholder: "No definido" })),
            h("dt", null, "Horario de tarde"),
            h("dd", null, h(Field, { value: hours.afternoon, placeholder: "No definido" }))
          )
        )
      );

      /* E. Redes sociales */
      if (socialLinks.length) {
        children.push(
          h(
            Section,
            { key: "social", title: "Redes sociales" },
            h(
              "div",
              { className: "dc-clinic-preview__social" },
              socialLinks.map(function (link) {
                return h(
                  "a",
                  { key: link.label, className: "dc-clinic-preview__social-link", href: link.href, target: "_blank", rel: "noopener noreferrer" },
                  link.label
                );
              })
            )
          )
        );
      }

      /* F. Logotipos */
      children.push(
        h(
          Section,
          { key: "logos", title: "Logotipos" },
          h(
            "div",
            { className: "dc-clinic-preview__logos" },
            logoVariants.map(function (variant) {
              return h(
                "figure",
                { key: variant.key, className: "dc-clinic-preview__logo-card" + (variant.dark ? " dc-clinic-preview__logo-card--dark" : "") },
                asset(variant.path, "Logotipo " + variant.label.toLowerCase() + " de " + name, "dc-clinic-preview__logo-thumb", "Sin imagen"),
                h("figcaption", null, variant.label)
              );
            })
          )
        )
      );

      /* G. Fotografías */
      children.push(
        h(
          Section,
          { key: "photos", title: "Fotografías" },
          h(
            "div",
            { className: "dc-clinic-preview__photos" },
            photos.map(function (photo) {
              return h(
                "figure",
                { key: photo.key, className: "dc-clinic-preview__photo-card" },
                asset(photo.path, photo.label + " — " + name, "dc-clinic-preview__photo-img", "Sin imagen"),
                h("figcaption", null, photo.label)
              );
            })
          )
        )
      );

      /* H. Textos y SEO (sección secundaria compacta) */
      var textsChildren = [];

      function textBlock(label, value) {
        var v = text(value);
        return h(
          "div",
          { key: label, className: "dc-clinic-preview__text-block" },
          h("h3", null, label),
          v ? h("p", null, v) : h("p", { className: "dc-clinic-preview__empty" }, "No definido")
        );
      }

      textsChildren.push(textBlock("Texto principal de la portada", content.heroTitle));
      textsChildren.push(textBlock("Título de la sección Nosotros", content.aboutTitle));
      textsChildren.push(textBlock("Texto de la sección Nosotros", content.aboutText));
      textsChildren.push(textBlock("Título de beneficios", content.benefitsTitle));
      textsChildren.push(textBlock("Introducción de beneficios", content.benefitsIntro));
      textsChildren.push(textBlock("Introducción de la sección Equipo", content.teamIntro));
      textsChildren.push(textBlock("Introducción de la sección Contacto", content.contactIntro));
      textsChildren.push(textBlock("Texto del footer", content.footerText));

      if (stats.length) {
        textsChildren.push(
          h(
            "div",
            { key: "stats", className: "dc-clinic-preview__text-block" },
            h("h3", null, "Indicadores de la sección Nosotros"),
            h(
              "ul",
              { className: "dc-clinic-preview__stats" },
              stats.map(function (stat, index) {
                var s = asObject(stat);
                return h(
                  "li",
                  { key: index },
                  h("strong", null, text(s.value) || "—"),
                  " ",
                  h("span", null, text(s.label) || "")
                );
              })
            )
          )
        );
      }

      if (benefits.length) {
        textsChildren.push(
          h(
            "div",
            { key: "benefits", className: "dc-clinic-preview__text-block" },
            h("h3", null, "Beneficios"),
            h(
              "ul",
              { className: "dc-clinic-preview__benefits" },
              benefits.map(function (benefit, index) {
                var b = asObject(benefit);
                return h(
                  "li",
                  { key: index, className: "dc-clinic-preview__benefit" },
                  asset(b.image, "Imagen del beneficio " + (text(b.title) || index + 1), "dc-clinic-preview__benefit-img", "Sin imagen"),
                  h(
                    "div",
                    null,
                    h("strong", null, text(b.title) || "Beneficio"),
                    text(b.description) ? h("p", null, text(b.description)) : null
                  )
                );
              })
            )
          )
        );
      }

      textsChildren.push(textBlock("Título SEO", seo.title));
      textsChildren.push(textBlock("Descripción SEO", seo.description));
      textsChildren.push(textBlock("Texto alternativo de la imagen Open Graph", seo.ogImageAlt));
      textsChildren.push(textBlock("Palabras clave SEO", seo.keywords));
      textsChildren.push(
        h(
          "div",
          { key: "og", className: "dc-clinic-preview__text-block" },
          h("h3", null, "Imagen Open Graph"),
          asset(seo.ogImage, seo.ogImageAlt || "Imagen Open Graph de " + name, "dc-clinic-preview__og-img", "Sin imagen"),
          text(seo.ogImage)
            ? h("p", { className: "dc-clinic-preview__og-path" }, text(seo.ogImage))
            : h("p", { className: "dc-clinic-preview__empty" }, "No definida")
        )
      );

      children.push(
        h(
          "details",
          { key: "texts", className: "dc-clinic-preview__details" },
          h("summary", null, "Textos y SEO del contenido"),
          h("div", { className: "dc-clinic-preview__details-body" }, textsChildren)
        )
      );

      return h("div", { className: "dc-clinic-preview" }, children);
    }
  });

  /* ---------- Plantillas para el resto de colecciones ---------- */

  function CollectionHeader(props) {
    return h(
      "header",
      { className: "dc-clinic-preview__header dc-clinic-preview__header--compact" },
      h(
        "div",
        { className: "dc-clinic-preview__header-inner" },
        h(
          "div",
          null,
          h("p", { className: "dc-clinic-preview__clinic-name" }, props.title),
          props.subtitle
            ? h("p", { className: "dc-clinic-preview__clinic-location" }, props.subtitle)
            : null
        ),
        h("span", { className: "dc-clinic-preview__badge" }, "Vista previa")
      )
    );
  }

  function Chip(props) {
    return h("span", { className: "dc-clinic-preview__chip" + (props.muted ? " dc-clinic-preview__chip--muted" : "") }, props.children);
  }

  function EmptyState(props) {
    return h(
      "div",
      { className: "dc-clinic-preview__empty-state" },
      h("p", null, props.message || "No hay elementos para mostrar."),
      props.hint ? h("p", { className: "dc-clinic-preview__empty" }, props.hint) : null
    );
  }

  function chipList(values, muted) {
    return asList(values)
      .map(text)
      .filter(Boolean)
      .map(function (value, index) {
        return h(Chip, { key: index, muted: muted }, value);
      });
  }

  var TreatmentsPreview = createClass({
    render: function () {
      var props = this.props || {};
      var data = entryData(props.entry);
      var getAsset = typeof props.getAsset === "function" ? props.getAsset : null;
      var items = asList(data.treatments);

      function asset(path, alt, className, placeholder) {
        return h(AssetImg, { getAsset: getAsset, path: path, alt: alt, className: className, placeholder: placeholder });
      }

      var cards = items.map(function (item, index) {
        var t = asObject(item);
        var name = text(t.name) || "Tratamiento " + (index + 1);
        var highlights = chipList(t.highlights);
        var keywords = chipList(t.keywords, true);
        var specialist = text(t.specialist);
        var description = text(t.description);
        return h(
          "article",
          { key: index, className: "dc-clinic-preview__card" },
          asset(t.image, "Imagen de " + name, "dc-clinic-preview__card-img", "Sin imagen"),
          h(
            "div",
            { className: "dc-clinic-preview__card-body" },
            h("h3", { className: "dc-clinic-preview__card-title" }, name),
            description
              ? h("p", { className: "dc-clinic-preview__card-text" }, description)
              : h("p", { className: "dc-clinic-preview__card-text dc-clinic-preview__empty" }, "Sin descripción"),
            highlights.length
              ? h("div", { className: "dc-clinic-preview__chips" }, highlights)
              : null,
            specialist
              ? h("p", { className: "dc-clinic-preview__card-meta" }, "Especialista: ", h("strong", null, specialist))
              : null,
            keywords.length
              ? h(
                  "details",
                  { className: "dc-clinic-preview__mini-details" },
                  h("summary", null, "Términos del asistente"),
                  h("div", { className: "dc-clinic-preview__chips" }, keywords)
                )
              : null
          )
        );
      });

      return h(
        "div",
        { className: "dc-clinic-preview" },
        h(CollectionHeader, { title: "Tratamientos", subtitle: items.length + (items.length === 1 ? " tratamiento" : " tratamientos") }),
        h(
          "div",
          { className: "dc-clinic-preview__section" },
          items.length
            ? h("div", { className: "dc-clinic-preview__grid" }, cards)
            : h(EmptyState, { message: "No hay tratamientos publicados.", hint: "Añade elementos en la colección para verlos aquí." })
        )
      );
    }
  });

  var ProfessionalsPreview = createClass({
    render: function () {
      var props = this.props || {};
      var data = entryData(props.entry);
      var getAsset = typeof props.getAsset === "function" ? props.getAsset : null;
      var items = asList(data.professionals);

      function asset(path, alt, className, placeholder) {
        return h(AssetImg, { getAsset: getAsset, path: path, alt: alt, className: className, placeholder: placeholder });
      }

      var cards = items.map(function (item, index) {
        var p = asObject(item);
        var name = text(p.name) || "Profesional " + (index + 1);
        var role = text(p.role);
        var registry = text(p.registry);
        var quote = text(p.quote);
        var bio = text(p.bio);
        return h(
          "article",
          { key: index, className: "dc-clinic-preview__card dc-clinic-preview__card--pro" },
          asset(p.image, "Fotografía de " + name, "dc-clinic-preview__pro-img", "Sin foto"),
          h(
            "div",
            { className: "dc-clinic-preview__card-body" },
            h("h3", { className: "dc-clinic-preview__card-title" }, name),
            role ? h("p", { className: "dc-clinic-preview__card-role" }, role) : null,
            registry ? h(Chip, { muted: true }, registry) : null,
            quote
              ? h("blockquote", { className: "dc-clinic-preview__quote" }, "“" + quote + "”")
              : null,
            bio
              ? h("p", { className: "dc-clinic-preview__card-text" }, bio)
              : h("p", { className: "dc-clinic-preview__card-text dc-clinic-preview__empty" }, "Sin biografía")
          )
        );
      });

      return h(
        "div",
        { className: "dc-clinic-preview" },
        h(CollectionHeader, { title: "Profesionales", subtitle: items.length + (items.length === 1 ? " miembro" : " miembros") }),
        h(
          "div",
          { className: "dc-clinic-preview__section" },
          items.length
            ? h("div", { className: "dc-clinic-preview__grid dc-clinic-preview__grid--pro" }, cards)
            : h(EmptyState, { message: "No hay profesionales publicados." })
        )
      );
    }
  });

  var GalleryPreview = createClass({
    render: function () {
      var props = this.props || {};
      var data = entryData(props.entry);
      var getAsset = typeof props.getAsset === "function" ? props.getAsset : null;
      var items = asList(data.items);

      function asset(path, alt, className, placeholder) {
        return h(AssetImg, { getAsset: getAsset, path: path, alt: alt, className: className, placeholder: placeholder });
      }

      var categories = {};
      items.forEach(function (item) {
        var cat = text(asObject(item).category) || "sin categoría";
        categories[cat] = (categories[cat] || 0) + 1;
      });

      var cards = items.map(function (item, index) {
        var g = asObject(item);
        var title = text(g.title) || "Elemento " + (index + 1);
        var category = text(g.category);
        var subtitle = text(g.subtitle);
        var label = text(g.label);
        var number = text(g.number);
        var description = text(g.description);
        var benefits = chipList(asList(g.benefits).map(function (b) { return asObject(b).benefit; }));
        var secondary = text(g.secondaryImage);
        var alt = text(g.imageAlt) || title;
        return h(
          "article",
          { key: index, className: "dc-clinic-preview__card dc-clinic-preview__card--gallery" },
          h(
            "div",
            { className: "dc-clinic-preview__gallery-media" },
            asset(g.image, alt, "dc-clinic-preview__card-img", "Sin imagen")
          ),
          h(
            "div",
            { className: "dc-clinic-preview__card-body" },
            h(
              "div",
              { className: "dc-clinic-preview__chips" },
              category ? h(Chip, null, category) : null,
              number ? h(Chip, { muted: true }, "N.º " + number) : null,
              label ? h(Chip, null, label) : null
            ),
            h("h3", { className: "dc-clinic-preview__card-title" }, title),
            subtitle ? h("p", { className: "dc-clinic-preview__card-subtitle" }, subtitle) : null,
            description
              ? h("p", { className: "dc-clinic-preview__card-text" }, description)
              : null,
            benefits.length ? h("div", { className: "dc-clinic-preview__chips" }, benefits) : null,
            secondary
              ? h(
                  "div",
                  { className: "dc-clinic-preview__gallery-secondary" },
                  asset(secondary, alt + " (vista adicional)", "dc-clinic-preview__gallery-thumb", "Sin imagen"),
                  h("span", { className: "dc-clinic-preview__card-meta" }, "Imagen adicional")
                )
              : null
          )
        );
      });

      var categoryChips = Object.keys(categories).map(function (cat) {
        return h(Chip, { key: cat }, cat + " (" + categories[cat] + ")");
      });

      return h(
        "div",
        { className: "dc-clinic-preview" },
        h(CollectionHeader, { title: "Galería de ambientes y tecnología", subtitle: items.length + (items.length === 1 ? " elemento" : " elementos") }),
        h(
          "div",
          { className: "dc-clinic-preview__section" },
          categoryChips.length ? h("div", { className: "dc-clinic-preview__chips dc-clinic-preview__chips--top" }, categoryChips) : null,
          items.length
            ? h("div", { className: "dc-clinic-preview__grid dc-clinic-preview__grid--gallery" }, cards)
            : h(EmptyState, { message: "No hay elementos en la galería." })
        )
      );
    }
  });

  var VideosPreview = createClass({
    render: function () {
      var props = this.props || {};
      var data = entryData(props.entry);
      var getAsset = typeof props.getAsset === "function" ? props.getAsset : null;
      var items = asList(data.videos);

      function asset(path, alt, className, placeholder) {
        return h(AssetImg, { getAsset: getAsset, path: path, alt: alt, className: className, placeholder: placeholder });
      }

      var cards = items.map(function (item, index) {
        var v = asObject(item);
        var title = text(v.title) || "Video " + (index + 1);
        var description = text(v.description);
        var duration = text(v.duration);
        var category = text(v.category);
        var platform = text(v.platform);
        var videoUrl = text(v.videoUrl);
        var thumb = text(v.thumbnail);
        var external = httpsUrl(videoUrl);
        var local = videoUrl.charAt(0) === "/" ? videoUrl : null;

        var media;
        if (local) {
          media = h("video", {
            className: "dc-clinic-preview__video-player",
            src: local,
            controls: true,
            preload: "none",
            playsInline: true
          });
        } else if (thumb || external) {
          media = h(
            "a",
            { href: external || "#", target: external ? "_blank" : undefined, rel: external ? "noopener noreferrer" : undefined, className: "dc-clinic-preview__video-thumb-link" },
            asset(thumb, "Miniatura de " + title, "dc-clinic-preview__card-img dc-clinic-preview__video-thumb", "Sin miniatura")
          );
        } else {
          media = asset(thumb, "Miniatura de " + title, "dc-clinic-preview__card-img dc-clinic-preview__video-thumb", "Sin miniatura");
        }

        return h(
          "article",
          { key: index, className: "dc-clinic-preview__card" },
          h("div", { className: "dc-clinic-preview__video-media" },
            media,
            duration ? h("span", { className: "dc-clinic-preview__duration" }, duration) : null
          ),
          h(
            "div",
            { className: "dc-clinic-preview__card-body" },
            h(
              "div",
              { className: "dc-clinic-preview__chips" },
              category ? h(Chip, null, category) : null,
              platform ? h(Chip, { muted: true }, platform) : null
            ),
            h("h3", { className: "dc-clinic-preview__card-title" }, title),
            description
              ? h("p", { className: "dc-clinic-preview__card-text" }, description)
              : h("p", { className: "dc-clinic-preview__card-text dc-clinic-preview__empty" }, "Sin descripción"),
            videoUrl
              ? external
                ? h("a", { className: "dc-clinic-preview__button", href: external, target: "_blank", rel: "noopener noreferrer" }, "Ver video")
                : h("p", { className: "dc-clinic-preview__card-meta" }, "Archivo local: ", videoUrl)
              : h("p", { className: "dc-clinic-preview__empty" }, "Sin URL de video")
          )
        );
      });

      return h(
        "div",
        { className: "dc-clinic-preview" },
        h(CollectionHeader, { title: "Videos y contenido audiovisual", subtitle: items.length + (items.length === 1 ? " video" : " videos") }),
        h(
          "div",
          { className: "dc-clinic-preview__section" },
          items.length
            ? h("div", { className: "dc-clinic-preview__grid dc-clinic-preview__grid--videos" }, cards)
            : h(EmptyState, { message: "No hay videos publicados." })
        )
      );
    }
  });

  var AssistantFaqsPreview = createClass({
    render: function () {
      var props = this.props || {};
      var data = entryData(props.entry);
      var items = asList(data.faqs);

      var faqs = items.map(function (item, index) {
        var f = asObject(item);
        var topic = text(f.topic) || "Tema " + (index + 1);
        var answer = text(f.answer);
        var id = text(f.id);
        var keywords = chipList(f.keywords, true);
        return h(
          "details",
          { key: index, className: "dc-clinic-preview__faq" },
          h(
            "summary",
            { className: "dc-clinic-preview__faq-summary" },
            h("span", { className: "dc-clinic-preview__faq-topic" }, topic),
            id ? h("span", { className: "dc-clinic-preview__faq-id" }, id) : null
          ),
          h(
            "div",
            { className: "dc-clinic-preview__faq-body" },
            answer
              ? h("p", { className: "dc-clinic-preview__faq-answer" }, answer)
              : h("p", { className: "dc-clinic-preview__faq-answer dc-clinic-preview__empty" }, "Sin respuesta"),
            keywords.length
              ? h(
                  "details",
                  { className: "dc-clinic-preview__mini-details" },
                  h("summary", null, "Términos que reconoce el asistente"),
                  h("div", { className: "dc-clinic-preview__chips" }, keywords)
                )
              : null
          )
        );
      });

      return h(
        "div",
        { className: "dc-clinic-preview" },
        h(CollectionHeader, { title: "Preguntas frecuentes del asistente", subtitle: items.length + (items.length === 1 ? " tema" : " temas") }),
        h(
          "div",
          { className: "dc-clinic-preview__section" },
          items.length
            ? h("div", { className: "dc-clinic-preview__faq-list" }, faqs)
            : h(EmptyState, { message: "No hay preguntas publicadas." })
        )
      );
    }
  });

  CMS.registerPreviewTemplate("clinic", ClinicPreview);
  CMS.registerPreviewTemplate("treatments", TreatmentsPreview);
  CMS.registerPreviewTemplate("professionals", ProfessionalsPreview);
  CMS.registerPreviewTemplate("gallery", GalleryPreview);
  CMS.registerPreviewTemplate("videos", VideosPreview);
  CMS.registerPreviewTemplate("assistant-faqs", AssistantFaqsPreview);
})();
