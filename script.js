var url = "https://crm.skch.cz/ajax0/procedure.php"

async function getJson(cmd) {
  var res = await fetch(url + "?cmd=" + cmd, {
    method: "GET",
    credentials: "include"
  })
  return await res.json()
}

function nastavStav(text, typ) {
  var stav = document.getElementById("stav")
  stav.textContent = text
  stav.className = typ
}

function naplnUzivatele(lide) {
  var select = document.getElementById("uzivatel")
  select.innerHTML = ""

  lide.forEach(l => {
    var opt = document.createElement("option")
    opt.value = l.ID
    opt.textContent = l.name
    select.appendChild(opt)
  })
}

function naplnDrinky(typy) {
  var div = document.getElementById("drinky")
  div.innerHTML = ""

  typy.forEach(t => {
    var row = document.createElement("div")
    row.className = "drink"

    var label = document.createElement("span")
    label.textContent = t.typ

    var input = document.createElement("input")
    input.type = "number"
    input.value = 0
    input.dataset.typ = t.typ

    row.appendChild(label)
    row.appendChild(input)
    div.appendChild(row)
  })
}

function resetujDrinky() {
  document.querySelectorAll("#drinky input").forEach(i => i.value = 0)
}

async function nacist() {
  try {
    nastavStav("Načítám...", "info")

    var lide = await getJson("getPeopleList")
    var typy = await getJson("getTypesList")

    naplnUzivatele(Object.values(lide))
    naplnDrinky(Object.values(typy))

    nastavStav("", "")
  } catch {
    nastavStav("Chyba načítání", "error")
  }
}

async function odesli() {
  var btn = document.getElementById("odeslatTl")
  btn.disabled = true

  nastavStav("Odesílám...", "info")

  try {
    var user = document.getElementById("uzivatel").value

    var drinky = []
    document.querySelectorAll("#drinky input").forEach(i => {
      drinky.push({
        type: i.dataset.typ,
        value: Number(i.value) || 0
      })
    })

    var res = await fetch(url + "?cmd=saveDrinks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        user: user,
        drinks: drinky
      })
    })

    var json = await res.json()

    if (json.msg == 1) {
      nastavStav("Odesláno ✔", "ok")
      resetujDrinky()
    } else {
      nastavStav("Chyba serveru", "error")
    }
  } catch {
    nastavStav("Chyba odeslání", "error")
  } finally {
    btn.disabled = false
  }
}

document.getElementById("odeslatTl").addEventListener("click", odesli)

nacist()