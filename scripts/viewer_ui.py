"""Interactions shared by the desktop, touch and clean-frame viewer checks."""

def select_scene(page,scene,touch=False):
 press=page.tap if touch else page.click
 press('#stops')
 assert page.is_visible('#stations')
 press(f'#rail [data-scene="{scene}"]')
 assert page.is_hidden('#stations')
 assert page.get_attribute('#rail [aria-current="true"]','data-scene')==str(scene)

def expand_places(page,total,clean=False):
 """Check every page against the independent ledger, including the final partial page."""
 rows=page.locator('#places button')
 more=page.locator('#loadMore')
 assert str(total) in page.text_content('#total')
 assert rows.count()==min(24,total)
 for offset in range(24,total,24):
  if clean:
   # The frame renderer intentionally hides the UI with ?clean.
   more.evaluate('b=>b.click()')
  else:
   more.click()
  assert rows.count()==min(offset+24,total),(offset,total,rows.count())
 assert more.evaluate('b=>b.hidden')
 return rows.count()
