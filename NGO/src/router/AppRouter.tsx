import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home/Home';
import News from '../pages/News/News';
import About from '../pages/About/About';
import Layout from '../components/Layout/Layout';
import NewsSingle from '../pages/NewsSingle/NewsSingle';
import Guide from '../pages/Guide/Guide';
import GuideItem from '../pages/GuideItem/GuideItem';
import Requests from '../pages/Requests/Requests';
import { Contacts } from '../pages/Contacts/Contacts';

const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/news" element={<News />} />
      <Route path="/about" element={<About />} />
      <Route path="/guide" element={<Guide />} />
      <Route path="/guide/item/:id" element={<GuideItem />} />
      <Route path="/guide/:categoryId" element={<Guide />} />
      <Route path="/requests" element={<Requests />} />
      <Route path="/contacts" element={<Contacts />} />
      <Route path="/news/:id" element={<NewsSingle />} />
      <Route path="*" element={<Layout><div className="container">Сторінку не знайдено</div></Layout>} />
    </Routes>
  );
};

export default AppRouter;