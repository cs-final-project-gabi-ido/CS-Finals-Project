import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import ChartPanel from './ChartPanel.jsx'


const TaggersTags = ({ categories = [], taggerStats = [] }) => {
    const options = {
        chart: {
            type: "column",
        },
        title: {
            text: "יחס תיוגים לפי קטגוריה",
        },
        xAxis: {
            categories,
            title: { text: "Tagger" },
        },
        yAxis: {
            min: 0,
            title: { text: "Total tags" },
            stackLabels: {
                enabled: true, // shows total number on top
            },
        },
        plotOptions: {
            column: {
                stacking: "normal", // makes it one column total
            },
        },
        tooltip: {
            shared: true,
        },
        series: [
            {
                name: "Positive",
                data: taggerStats.map((x) => x.positiveTags),
                color: "green",
            },
            {
                name: "Negative",
                data: taggerStats.map((x) => x.negativeTags),
                color: "red",
            },
            {
                name: "Unsure",
                data: taggerStats.map((x) => x.unsureTags),
                color: "gray",
            },
        ],
    };
    return (
        <ChartPanel
            title="ניתוח מתייגים"
            subtitle="יחס תיוגים"
            loading={false}

        >
            <HighchartsReact highcharts={Highcharts} options={options} />
        </ChartPanel>
    )
}

export default TaggersTags
