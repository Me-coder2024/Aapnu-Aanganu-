-- Idempotent starter content. No prices, opening hours or customer reviews are invented.
insert into public.site_settings(key,value) values
 ('phones','["8238070191","9979850989"]'),
 ('address','{"text":"Veniyapura, Near Padra, Vadodara, Gujarat, India"}'),
 ('timings','{"text":"Day Package · 11:00 AM – 3:00 PM | Evening Package · 5:00 PM – 10:00 PM"}'),
 ('whatsapp','{"number":"918238070191"}'),
 ('booking','{"min_guests":10,"max_guests":150,"blocked_dates":[]}'),
 ('social','{}'),
 ('seo','{"title":"Aapnu Aanganu | Gujarati Thali & Farm Dining near Padra","description":"Gujarati thali, seasonal vegetables and farm-fresh buttermilk in Veniyapura near Padra, Vadodara."}')
on conflict(key) do nothing;
insert into public.content_blocks(slug,title_en,title_gu,body_en,body_gu) values
 ('hero','Farm-fresh. Village-true.','ખેતરની તાજગી, ગામડાનો અસલી સ્વાદ!','Dine · Relax · Reconnect with Nature','જમો · આરામ કરો · પ્રકૃતિ સાથે જોડાઓ'),
 ('farm',E'From the farm,\nto your plate.','ખેતરથી તમારી થાળી સુધી.','Good food begins long before it reaches the kitchen. With seasonal vegetables, honest ingredients, and recipes that feel like home. Here in Veniyapura, we bring a little of our village to every plate.','મોસમી શાકભાજી અને ઘર જેવા સ્વાદ સાથે અમારી પરંપરાગત ગુજરાતી થાળીનો આનંદ માણો.'),
 ('about',E'A little village.\nA lot of heart.','અમારું આંગણું, તમારું ઘર.','Aapnu Aanganu means “our courtyard.” A place where the table is always a little bigger, the buttermilk is always a little cooler, and there’s always room for one more.','આપણું આંગણું એટલે પરિવાર અને મિત્રો સાથે ભોજન માણવાની જગ્યા. આવો, ગામડાનો અસલી સ્વાદ માણો.'),
 ('low-slow',E'Good things\ntake their time.','ધીમે રાંધેલું, પ્રેમથી પીરસેલું.','Rotlis off the flame. Shaak simmering slowly. The familiar fragrance of a Gujarati kitchen. We keep things simple, seasonal, and full of the kind of care you can taste.','ગરમ રોટલી, મોસમી શાક અને ગુજરાતી રસોડાની સુગંધ. સાદું ભોજન, ભરપૂર પ્રેમ.'),
 ('food','Our food.','અમારું ભોજન.','A thali full of tradition. Fresh shaak, soft rotlis, comforting dal, and a generous helping of Gujarati hospitality.','તાજાં શાક, નરમ રોટલી, દાળ અને ગુજરાતી મહેમાનગતિ સાથે પરંપરાગત થાળી.'),
 ('spaces','Room to reconnect.','સાથે સમય વિતાવવાની જગ્યા.','Long conversations. Unhurried meals. A place to bring everyone together, from family Sundays to your next big celebration.','પરિવાર, મિત્રો અને ઉજવણી માટે સૌને એકસાથે લાવતી જગ્યા.'),
 ('booking-cta','Bring your people.','તમારા લોકોને સાથે લાવો.','A family day out, a team lunch, a celebration. Let’s make a little room for you.','પરિવાર, ટીમ લંચ કે ઉજવણી માટે તમારી જગ્યા બુક કરો.')
on conflict(slug) do nothing;
insert into public.menu_categories(name_en,name_gu,sort_order)
select x.* from(values('Thali','થાળી',1),('Vegetables','શાકભાજી',2),('Refreshments','પીણાં',3)) x(name_en,name_gu,sort_order)
where not exists(select 1 from public.menu_categories c where c.name_en=x.name_en);
insert into public.menu_items(name_en,name_gu,description_en,description_gu,is_featured,sort_order,category_id)
select x.name_en,x.name_gu,x.description_en,x.description_gu,true,x.sort_order,c.id from(values
 ('Gujarati Traditional Thali','ગુજરાતી પરંપરાગત થાળી','A generous Gujarati meal. Ask our team about today’s seasonal selection.','મોસમી વાનગીઓ સાથે પરંપરાગત ગુજરાતી ભોજન.',1,'Thali'),
 ('Fresh & Seasonal Vegetables','તાજાં મોસમી શાક','Seasonal vegetables prepared with familiar Gujarati flavours.','ગુજરાતી સ્વાદ સાથે તૈયાર કરેલાં મોસમી શાકભાજી.',2,'Vegetables'),
 ('Farm-Fresh Buttermilk','તાજી છાશ','A cooling companion to your thali.','તમારી થાળી સાથે તાજગીભરી છાશ.',3,'Refreshments'),
 ('Local Refreshments','સ્થાનિક પીણાં','Ask us what’s fresh and refreshing today.','આજનાં તાજાં પીણાં વિશે અમને પૂછો.',4,'Refreshments')
) x(name_en,name_gu,description_en,description_gu,sort_order,category)
join public.menu_categories c on c.name_en=x.category
where not exists(select 1 from public.menu_items m where m.name_en=x.name_en);
-- Gallery intentionally empty until real restaurant photos are uploaded.
